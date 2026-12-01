import { BadRequestException, Body, Controller, Delete, ForbiddenException, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { ALL_PERMISSIONS, hasPermission, type PermissionKey } from '@kafe/shared';
import { AuditService } from '../common/audit.service';
import type { AuthUser } from '../common/auth.types';
import { ClientIp, CurrentUser, RequirePermissions } from '../common/decorators';
import { PrismaService } from '../prisma/prisma.service';

class CreateRoleDto {
  @Matches(/^[A-Z][A-Z0-9_]{1,39}$/, { message: 'name must be UPPER_SNAKE_CASE' }) name: string;
  @IsOptional() @IsString() @MaxLength(300) description?: string;
  @IsArray() @ArrayMaxSize(100) @IsString({ each: true }) permissions: string[];
}

class UpdateRoleDto {
  @IsOptional() @IsString() @MaxLength(300) description?: string;
  @IsOptional() @IsArray() @ArrayMaxSize(100) @IsString({ each: true }) permissions?: string[];
}

@ApiTags('admin · roles')
@ApiBearerAuth()
@Controller('admin/roles')
export class RolesController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  private shape(r: { permissions: { permission: { key: string } }[] } & Record<string, any>) {
    const { permissions, ...rest } = r;
    return { ...rest, permissions: permissions.map((p) => p.permission.key).sort() };
  }

  /** Validates the key list, and blocks granting permissions the acting user doesn't hold themselves. */
  private async resolvePermissions(keys: string[], actor: AuthUser) {
    const unique = [...new Set(keys)];
    const bad = unique.filter((k) => !(ALL_PERMISSIONS as string[]).includes(k));
    if (bad.length) throw new BadRequestException(`Unknown permissions: ${bad.join(', ')}`);
    const escalating = unique.filter((k) => !hasPermission(actor.permissions, k as PermissionKey));
    if (escalating.length) throw new ForbiddenException(`You cannot grant permissions you don't have: ${escalating.join(', ')}`);
    return this.prisma.permission.findMany({ where: { key: { in: unique } } });
  }

  @Get()
  @RequirePermissions('roles:read')
  async list() {
    const rows = await this.prisma.role.findMany({
      orderBy: { name: 'asc' },
      include: { permissions: { include: { permission: true } }, _count: { select: { users: true } } },
    });
    return rows.map((r) => this.shape(r));
  }

  /** Catalogue used by the role editor to render the permission matrix. */
  @Get('permissions')
  @RequirePermissions('roles:read')
  permissions() {
    return this.prisma.permission.findMany({ orderBy: [{ resource: 'asc' }, { action: 'asc' }] });
  }

  @Post()
  @RequirePermissions('roles:create')
  async create(@Body() dto: CreateRoleDto, @CurrentUser() actor: AuthUser, @ClientIp() ip?: string) {
    const perms = await this.resolvePermissions(dto.permissions, actor);
    const role = await this.prisma.role.create({
      data: {
        name: dto.name,
        description: dto.description,
        permissions: { create: perms.map((p) => ({ permissionId: p.id })) },
      },
      include: { permissions: { include: { permission: true } } },
    });
    await this.audit.record({ user: actor, action: 'role.create', resource: 'role', resourceId: role.id, ip });
    return this.shape(role);
  }

  @Patch(':id')
  @RequirePermissions('roles:update')
  async update(@Param('id') id: string, @Body() dto: UpdateRoleDto, @CurrentUser() actor: AuthUser, @ClientIp() ip?: string) {
    const role = await this.prisma.role.findUnique({ where: { id } });
    if (!role) throw new BadRequestException('Unknown role');
    if (role.name === 'SUPER_ADMIN') throw new ForbiddenException('The SUPER_ADMIN role cannot be modified');
    if (actor.roleId === id) throw new ForbiddenException('You cannot edit your own role');

    const perms = dto.permissions ? await this.resolvePermissions(dto.permissions, actor) : null;
    const updated = await this.prisma.$transaction(async (tx) => {
      if (perms) {
        await tx.rolePermission.deleteMany({ where: { roleId: id } });
        await tx.rolePermission.createMany({ data: perms.map((p) => ({ roleId: id, permissionId: p.id })) });
      }
      return tx.role.update({
        where: { id },
        data: { description: dto.description },
        include: { permissions: { include: { permission: true } } },
      });
    });
    await this.audit.record({
      user: actor,
      action: 'role.update',
      resource: 'role',
      resourceId: id,
      meta: { name: role.name, permissions: perms?.length },
      ip,
    });
    return this.shape(updated);
  }

  @Delete(':id')
  @HttpCode(204)
  @RequirePermissions('roles:delete')
  async remove(@Param('id') id: string, @CurrentUser() actor: AuthUser, @ClientIp() ip?: string) {
    const role = await this.prisma.role.findUnique({ where: { id }, include: { _count: { select: { users: true } } } });
    if (!role) return;
    if (role.isSystem) throw new ForbiddenException('System roles cannot be deleted');
    if (role._count.users > 0) throw new BadRequestException('Reassign the users of this role before deleting it');
    await this.prisma.role.delete({ where: { id } });
    await this.audit.record({ user: actor, action: 'role.delete', resource: 'role', resourceId: id, meta: { name: role.name }, ip });
  }
}
