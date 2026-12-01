import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import bcrypt from 'bcryptjs';
import { IsBoolean, IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { LOCALE_CODES } from '@kafe/shared';
import { AuthService } from '../auth/auth.service';
import { AuditService } from '../common/audit.service';
import type { AuthUser } from '../common/auth.types';
import { ClientIp, CurrentUser, RequirePermissions } from '../common/decorators';
import { PrismaService } from '../prisma/prisma.service';

class CreateUserDto {
  @IsEmail() @MaxLength(200) email: string;
  @IsString() @MinLength(2) @MaxLength(120) name: string;
  @IsString() @MinLength(10) @MaxLength(200) password: string;
  @IsString() roleId: string;
  @IsOptional() @IsIn(LOCALE_CODES as unknown as string[]) preferredLocale?: string;
}

class UpdateUserDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(120) name?: string;
  @IsOptional() @IsString() roleId?: string;
  @IsOptional() @IsBoolean() isActive?: boolean;
  @IsOptional() @IsString() @MinLength(10) @MaxLength(200) password?: string;
  @IsOptional() @IsIn(LOCALE_CODES as unknown as string[]) preferredLocale?: string;
}

const SAFE = {
  id: true,
  email: true,
  name: true,
  isActive: true,
  preferredLocale: true,
  lastLoginAt: true,
  createdAt: true,
  roleId: true,
  role: { select: { id: true, name: true } },
} as const;

@ApiTags('admin · users')
@ApiBearerAuth()
@Controller('admin/users')
export class UsersController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly auth: AuthService,
  ) {}

  /** Only a SUPER_ADMIN may create, edit, or hand out the SUPER_ADMIN role. */
  private async assertCanTouchRole(actor: AuthUser, roleId: string) {
    const role = await this.prisma.role.findUnique({ where: { id: roleId } });
    if (!role) throw new BadRequestException('Unknown role');
    if (role.name === 'SUPER_ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Only a SUPER_ADMIN can assign the SUPER_ADMIN role');
    }
  }

  @Get()
  @RequirePermissions('users:read')
  list() {
    return this.prisma.user.findMany({ orderBy: { createdAt: 'asc' }, select: SAFE });
  }

  @Post()
  @RequirePermissions('users:create')
  async create(@Body() dto: CreateUserDto, @CurrentUser() actor: AuthUser, @ClientIp() ip?: string) {
    await this.assertCanTouchRole(actor, dto.roleId);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase().trim(),
        name: dto.name.trim(),
        passwordHash: await bcrypt.hash(dto.password, 12),
        roleId: dto.roleId,
        preferredLocale: dto.preferredLocale ?? 'en',
      },
      select: SAFE,
    });
    await this.audit.record({ user: actor, action: 'user.create', resource: 'user', resourceId: user.id, ip });
    return user;
  }

  @Patch(':id')
  @RequirePermissions('users:update')
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto, @CurrentUser() actor: AuthUser, @ClientIp() ip?: string) {
    const target = await this.prisma.user.findUnique({ where: { id }, include: { role: true } });
    if (!target) throw new BadRequestException('Unknown user');
    if (target.role.name === 'SUPER_ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Only a SUPER_ADMIN can modify a SUPER_ADMIN account');
    }
    if (dto.roleId && dto.roleId !== target.roleId) {
      await this.assertCanTouchRole(actor, dto.roleId);
      if (id === actor.id) throw new ForbiddenException('You cannot change your own role');
    }
    if (dto.isActive === false && id === actor.id) throw new ForbiddenException('You cannot deactivate yourself');

    const data: Record<string, unknown> = {};
    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.roleId !== undefined) data.roleId = dto.roleId;
    if (dto.isActive !== undefined) data.isActive = dto.isActive;
    if (dto.preferredLocale !== undefined) data.preferredLocale = dto.preferredLocale;
    if (dto.password) data.passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await this.prisma.user.update({ where: { id }, data, select: SAFE });
    if (dto.password || dto.isActive === false) await this.auth.revokeAll(id);
    await this.audit.record({
      user: actor,
      action: 'user.update',
      resource: 'user',
      resourceId: id,
      meta: { fields: Object.keys(data).map((k) => (k === 'passwordHash' ? 'password' : k)) },
      ip,
    });
    return user;
  }

  @Delete(':id')
  @HttpCode(204)
  @RequirePermissions('users:delete')
  async remove(@Param('id') id: string, @CurrentUser() actor: AuthUser, @ClientIp() ip?: string) {
    if (id === actor.id) throw new ForbiddenException('You cannot delete yourself');
    const target = await this.prisma.user.findUnique({ where: { id }, include: { role: true } });
    if (!target) return;
    if (target.role.name === 'SUPER_ADMIN') {
      if (actor.role !== 'SUPER_ADMIN') throw new ForbiddenException('Only a SUPER_ADMIN can delete a SUPER_ADMIN');
      const admins = await this.prisma.user.count({ where: { roleId: target.roleId, isActive: true } });
      if (admins <= 1) throw new ForbiddenException('Cannot delete the last SUPER_ADMIN');
    }
    await this.prisma.user.delete({ where: { id } });
    await this.auth.revokeAll(id);
    await this.audit.record({ user: actor, action: 'user.delete', resource: 'user', resourceId: id, meta: { email: target.email }, ip });
  }
}
