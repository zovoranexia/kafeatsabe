import { BadRequestException, Body, Controller, Get, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { LOCALE_CODES, UI_DICTIONARIES, isLocale, type UiKey } from '@kafe/shared';
import { AuditService } from '../common/audit.service';
import type { AuthUser } from '../common/auth.types';
import { ClientIp, CurrentUser, RequirePermissions } from '../common/decorators';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { PUBLIC_CACHE_PREFIX } from '../public/public.service';

const KNOWN_KEYS = new Set(Object.keys(UI_DICTIONARIES.en));

@ApiTags('admin · translations')
@ApiBearerAuth()
@Controller('admin/translations')
export class TranslationsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly redis: RedisService,
  ) {}

  /** Per-locale completeness: how many of the known UI keys have a non-empty value. */
  @Get('coverage')
  @RequirePermissions('translations:read')
  async coverage() {
    const rows = await this.prisma.uiTranslation.groupBy({ by: ['locale'], where: { value: { not: '' } }, _count: { _all: true } });
    const byLocale = new Map(rows.map((r) => [r.locale, r._count._all]));
    return LOCALE_CODES.map((code) => ({ locale: code, translated: byLocale.get(code) ?? 0, total: KNOWN_KEYS.size }));
  }

  /** Every known key for a locale, with the stored value and the English reference text. */
  @Get()
  @RequirePermissions('translations:read')
  async list(@Query('locale') locale: string) {
    if (!isLocale(locale)) throw new BadRequestException('Unsupported locale');
    const rows = await this.prisma.uiTranslation.findMany({ where: { locale } });
    const stored = new Map(rows.map((r) => [r.key, r.value]));
    return [...KNOWN_KEYS].map((key) => ({
      key,
      value: stored.get(key) ?? '',
      english: UI_DICTIONARIES.en[key as UiKey],
    }));
  }

  @Put()
  @RequirePermissions('translations:update')
  async save(
    @Body() body: { locale?: string; entries?: { key: string; value: string }[] },
    @CurrentUser() user: AuthUser,
    @ClientIp() ip?: string,
  ) {
    const { locale, entries } = body ?? {};
    if (!isLocale(locale)) throw new BadRequestException('Unsupported locale');
    if (!Array.isArray(entries) || entries.length === 0 || entries.length > 500) throw new BadRequestException('entries must be 1–500 items');
    for (const e of entries) {
      if (!e || !KNOWN_KEYS.has(e.key) || typeof e.value !== 'string' || e.value.length > 5000) {
        throw new BadRequestException(`Invalid entry: ${e?.key}`);
      }
    }
    await this.prisma.$transaction(
      entries.map((e) =>
        this.prisma.uiTranslation.upsert({
          where: { locale_key: { locale, key: e.key } },
          create: { locale, key: e.key, value: e.value.trim() },
          update: { value: e.value.trim() },
        }),
      ),
    );
    await this.redis.delPrefix(`${PUBLIC_CACHE_PREFIX}i18n:`);
    await this.audit.record({ user, action: 'translation.update', resource: 'translation', meta: { locale, count: entries.length }, ip });
    return { ok: true, saved: entries.length };
  }
}
