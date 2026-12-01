import { BadRequestException, Body, Controller, Get, Param, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Prisma } from '@prisma/client';
import { hasPermission } from '@kafe/shared';
import { AuditService } from '../common/audit.service';
import type { AuthUser } from '../common/auth.types';
import { ClientIp, CurrentUser, RequirePermissions } from '../common/decorators';
import { sanitize, type FieldSpec } from '../common/sanitize';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('admin · audit log')
@ApiBearerAuth()
@Controller('admin/audit')
export class AuditController {
  constructor(private readonly prisma: PrismaService) {}

  /** Read-only. Timestamps are UTC ISO strings; the UI renders them in Asia/Dili. */
  @Get()
  @RequirePermissions('audit:read')
  async list(
    @Query('resource') resource?: string,
    @Query('userId') userId?: string,
    @Query('take') take = '50',
    @Query('skip') skip = '0',
  ) {
    const where: Prisma.AuditLogWhereInput = {};
    if (resource) where.resource = resource;
    if (userId) where.userId = userId;
    const [items, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: Math.min(Math.max(Number(take) || 50, 1), 200),
        skip: Math.max(Number(skip) || 0, 0),
      }),
      this.prisma.auditLog.count({ where }),
    ]);
    return { items, total };
  }
}

const SETTINGS: Record<string, FieldSpec> = {
  contact: {
    address: { type: 'string', required: true, max: 300 },
    phone: { type: 'string', max: 40 },
    whatsapp: { type: 'string', max: 40 },
    email: { type: 'email', max: 200 },
  },
  social: {
    facebook: { type: 'url', max: 300 },
    instagram: { type: 'url', max: 300 },
  },
  frames: {
    enabled: { type: 'bool' },
    backgroundColor: { type: 'string', max: 7 },
    scrollHeightVh: { type: 'int', min: 200, max: 1200 },
  },
};

@ApiTags('admin · settings')
@ApiBearerAuth()
@Controller('admin/settings')
export class SettingsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  @RequirePermissions('settings:read')
  async all() {
    const rows = await this.prisma.siteSetting.findMany();
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  }

  @Put(':key')
  @RequirePermissions('settings:update')
  async put(@Param('key') key: string, @Body() body: unknown, @CurrentUser() user: AuthUser, @ClientIp() ip?: string) {
    const spec = SETTINGS[key];
    if (!spec) throw new BadRequestException(`Unknown setting "${key}"`);
    const value = sanitize(spec, body, false) as Prisma.InputJsonObject;
    if (key === 'frames' && value.backgroundColor && !/^#[0-9a-fA-F]{6}$/.test(String(value.backgroundColor))) {
      throw new BadRequestException('backgroundColor must be a #RRGGBB hex colour');
    }
    const row = await this.prisma.siteSetting.upsert({ where: { key }, create: { key, value }, update: { value } });
    await this.audit.record({ user, action: 'settings.update', resource: 'settings', resourceId: key, ip });
    return row;
  }
}

@ApiTags('admin · dashboard')
@ApiBearerAuth()
@Controller('admin/stats')
export class StatsController {
  constructor(private readonly prisma: PrismaService) {}

  /** Dashboard counters — only includes the figures the caller is allowed to read. */
  @Get()
  async stats(@CurrentUser() user: AuthUser) {
    const can = (p: Parameters<typeof hasPermission>[1]) => hasPermission(user.permissions, p);
    const [newInquiries, totalInquiries, menuItems, upcomingEvents, users] = await Promise.all([
      can('inquiries:read') ? this.prisma.inquiry.count({ where: { status: 'NEW' } }) : null,
      can('inquiries:read') ? this.prisma.inquiry.count() : null,
      can('menu:read') ? this.prisma.menuItem.count() : null,
      can('events:read') ? this.prisma.event.count({ where: { startsAt: { gte: new Date() } } }) : null,
      can('users:read') ? this.prisma.user.count() : null,
    ]);
    const recent = can('inquiries:read')
      ? await this.prisma.inquiry.findMany({ orderBy: { createdAt: 'desc' }, take: 5, select: { id: true, name: true, type: true, status: true, createdAt: true } })
      : [];
    return { newInquiries, totalInquiries, menuItems, upcomingEvents, users, recentInquiries: recent };
  }
}
