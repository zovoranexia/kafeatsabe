import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { isLocale } from '@kafe/shared';
import { AuditService } from '../common/audit.service';
import type { AuthUser } from '../common/auth.types';
import { ClientIp, CurrentUser, RequirePermissions } from '../common/decorators';
import { sanitize, type FieldSpec } from '../common/sanitize';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { PUBLIC_CACHE_PREFIX } from '../public/public.service';

const SCENE_FIELDS: FieldSpec = {
  sceneOrder: { type: 'int', required: true, min: 1, max: 50 },
  startPercent: { type: 'int', required: true, min: 0, max: 100 },
  endPercent: { type: 'int', required: true, min: 0, max: 100 },
  alignment: { type: 'enum', required: true, values: ['SPLIT', 'LEFT', 'RIGHT', 'CENTER'] },
  isActive: { type: 'bool' },
};

const SHORT = ['eyebrow', 'title', 'titleLeft', 'titleRight', 'scrollCue', 'metadata', 'infoBar'] as const;
const LONG = ['subtitle', 'body'] as const;

/** Validate the per-locale scene copy: only known keys, only strings, bounded lengths. */
function cleanContent(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new BadRequestException('content must be an object');
  const src = input as Record<string, any>;
  const out: Record<string, unknown> = {};
  const str = (v: unknown, max: number, k: string) => {
    if (typeof v !== 'string' || v.length > max) throw new BadRequestException(`${k} must be a string ≤ ${max} chars`);
    return v.trim();
  };
  for (const k of SHORT) if (src[k] !== undefined && src[k] !== '') out[k] = str(src[k], 200, k);
  for (const k of LONG) if (src[k] !== undefined && src[k] !== '') out[k] = str(src[k], 1200, k);
  if (src.cards !== undefined) {
    if (!Array.isArray(src.cards) || src.cards.length > 6) throw new BadRequestException('cards must be an array (max 6)');
    out.cards = src.cards.map((c: any, i: number) => ({
      label: str(c?.label ?? '', 80, `cards[${i}].label`),
      value: str(c?.value ?? '', 160, `cards[${i}].value`),
      detail: str(c?.detail ?? '', 300, `cards[${i}].detail`),
    }));
  }
  for (const k of ['primaryCta', 'secondaryCta'] as const) {
    if (src[k]) {
      const href = str(src[k].href ?? '', 300, `${k}.href`);
      if (!(href.startsWith('/') || /^https?:\/\//i.test(href))) throw new BadRequestException(`${k}.href must be a site path or http(s) URL`);
      out[k] = { label: str(src[k].label ?? '', 80, `${k}.label`), href };
    }
  }
  return out;
}

@ApiTags('admin · scroll scenes')
@ApiBearerAuth()
@Controller('admin/scenes')
export class ScenesController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly redis: RedisService,
  ) {}

  private bust() {
    return this.redis.delPrefix(`${PUBLIC_CACHE_PREFIX}scenes:`);
  }

  @Get()
  @RequirePermissions('scenes:read')
  async list() {
    const rows = await this.prisma.scrollScene.findMany({ orderBy: { sceneOrder: 'asc' }, include: { translations: true } });
    return rows.map((s) => ({
      ...s,
      translations: Object.fromEntries(s.translations.map((t) => [t.locale, t.content])),
    }));
  }

  @Post()
  @RequirePermissions('scenes:create')
  async create(@Body() body: unknown, @CurrentUser() user: AuthUser, @ClientIp() ip?: string) {
    const row = await this.prisma.scrollScene.create({ data: sanitize(SCENE_FIELDS, body, false) as never });
    await this.audit.record({ user, action: 'scene.create', resource: 'scene', resourceId: row.id, ip });
    await this.bust();
    return row;
  }

  @Patch(':id')
  @RequirePermissions('scenes:update')
  async update(@Param('id') id: string, @Body() body: unknown, @CurrentUser() user: AuthUser, @ClientIp() ip?: string) {
    const data = sanitize(SCENE_FIELDS, body, true);
    const row = await this.prisma.scrollScene.update({ where: { id }, data: data as never });
    await this.audit.record({ user, action: 'scene.update', resource: 'scene', resourceId: id, meta: { fields: Object.keys(data) }, ip });
    await this.bust();
    return row;
  }

  @Put(':id/translations/:locale')
  @RequirePermissions('scenes:update', 'translations:update')
  async putTranslation(
    @Param('id') id: string,
    @Param('locale') locale: string,
    @Body() body: { content?: unknown },
    @CurrentUser() user: AuthUser,
    @ClientIp() ip?: string,
  ) {
    if (!isLocale(locale)) throw new BadRequestException('Unsupported locale');
    const content = cleanContent(body?.content) as never;
    const row = await this.prisma.sceneTranslation.upsert({
      where: { sceneId_locale: { sceneId: id, locale } },
      create: { sceneId: id, locale, content },
      update: { content },
    });
    await this.audit.record({ user, action: 'scene.translate', resource: 'scene', resourceId: id, meta: { locale }, ip });
    await this.bust();
    return row;
  }

  @Delete(':id')
  @HttpCode(204)
  @RequirePermissions('scenes:delete')
  async remove(@Param('id') id: string, @CurrentUser() user: AuthUser, @ClientIp() ip?: string) {
    await this.prisma.scrollScene.delete({ where: { id } });
    await this.audit.record({ user, action: 'scene.delete', resource: 'scene', resourceId: id, ip });
    await this.bust();
  }
}
