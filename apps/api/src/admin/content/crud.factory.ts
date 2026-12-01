import { Body, Controller, Delete, Get, HttpCode, Inject, NotFoundException, Param, Patch, Post, Type } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Resource } from '@kafe/shared';
import { AuditService } from '../../common/audit.service';
import type { AuthUser } from '../../common/auth.types';
import { ClientIp, CurrentUser, RequirePermissions } from '../../common/decorators';
import { sanitize, type FieldSpec } from '../../common/sanitize';
import { PrismaService } from '../../prisma/prisma.service';

export interface CrudConfig {
  /** URL segment under /admin, e.g. "menu/items" */
  path: string;
  tag: string;
  /** RBAC resource: permissions are `${resource}:read|create|update|delete` */
  resource: Resource;
  /** Audit label, e.g. "menu_item" */
  label: string;
  fields: FieldSpec;
  /** Picks the Prisma model delegate */
  delegate: (prisma: PrismaService) => any;
  orderBy: object | object[];
  include?: object;
}

/**
 * Builds a permission-guarded, audited, validated CRUD controller for a simple content model.
 * Reads need `<resource>:read`, writes need `:create|:update|:delete`.
 */
export function createCrudController(cfg: CrudConfig): Type<unknown> {
  @ApiTags(`admin · ${cfg.tag}`)
  @ApiBearerAuth()
  @Controller(`admin/${cfg.path}`)
  class CrudController {
    constructor(
      @Inject(PrismaService) private readonly prisma: PrismaService,
      @Inject(AuditService) private readonly audit: AuditService,
    ) {}

    private get model() {
      return cfg.delegate(this.prisma);
    }

    @Get()
    @RequirePermissions(`${cfg.resource}:read` as never)
    list() {
      return this.model.findMany({ orderBy: cfg.orderBy, include: cfg.include });
    }

    @Get(':id')
    @RequirePermissions(`${cfg.resource}:read` as never)
    async get(@Param('id') id: string) {
      const row = await this.model.findUnique({ where: { id }, include: cfg.include });
      if (!row) throw new NotFoundException();
      return row;
    }

    @Post()
    @RequirePermissions(`${cfg.resource}:create` as never)
    async create(@Body() body: Record<string, unknown>, @CurrentUser() user: AuthUser, @ClientIp() ip?: string) {
      const data = sanitize(cfg.fields, body, false);
      const row = await this.model.create({ data, include: cfg.include });
      await this.audit.record({ user, action: `${cfg.label}.create`, resource: cfg.label, resourceId: row.id, ip });
      return row;
    }

    @Patch(':id')
    @RequirePermissions(`${cfg.resource}:update` as never)
    async update(
      @Param('id') id: string,
      @Body() body: Record<string, unknown>,
      @CurrentUser() user: AuthUser,
      @ClientIp() ip?: string,
    ) {
      const data = sanitize(cfg.fields, body, true);
      const row = await this.model.update({ where: { id }, data, include: cfg.include });
      await this.audit.record({
        user,
        action: `${cfg.label}.update`,
        resource: cfg.label,
        resourceId: id,
        meta: { fields: Object.keys(data) },
        ip,
      });
      return row;
    }

    @Delete(':id')
    @HttpCode(204)
    @RequirePermissions(`${cfg.resource}:delete` as never)
    async remove(@Param('id') id: string, @CurrentUser() user: AuthUser, @ClientIp() ip?: string) {
      await this.model.delete({ where: { id } });
      await this.audit.record({ user, action: `${cfg.label}.delete`, resource: cfg.label, resourceId: id, ip });
    }
  }

  return CrudController;
}
