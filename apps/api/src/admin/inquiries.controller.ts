import { Body, Controller, Delete, Get, HttpCode, NotFoundException, Param, Patch, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Prisma } from '@prisma/client';
import { AuditService } from '../common/audit.service';
import type { AuthUser } from '../common/auth.types';
import { ClientIp, CurrentUser, RequirePermissions } from '../common/decorators';
import { sanitize, type FieldSpec } from '../common/sanitize';
import { PrismaService } from '../prisma/prisma.service';

const FIELDS: FieldSpec = {
  status: { type: 'enum', values: ['NEW', 'IN_PROGRESS', 'RESOLVED', 'SPAM'] },
  internalNote: { type: 'text', max: 3000 },
};

@ApiTags('admin · inquiries')
@ApiBearerAuth()
@Controller('admin/inquiries')
export class InquiriesController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  @RequirePermissions('inquiries:read')
  async list(
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('q') q?: string,
    @Query('take') take = '25',
    @Query('skip') skip = '0',
  ) {
    const where: Prisma.InquiryWhereInput = {};
    if (['NEW', 'IN_PROGRESS', 'RESOLVED', 'SPAM'].includes(status ?? '')) where.status = status as never;
    if (['CONTACT', 'WHOLESALE', 'EXPORT'].includes(type ?? '')) where.type = type as never;
    if (q) where.OR = [{ name: { contains: q, mode: 'insensitive' } }, { email: { contains: q, mode: 'insensitive' } }, { company: { contains: q, mode: 'insensitive' } }];
    const [items, total] = await Promise.all([
      this.prisma.inquiry.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: Math.min(Math.max(Number(take) || 25, 1), 100),
        skip: Math.max(Number(skip) || 0, 0),
        include: { handledBy: { select: { id: true, name: true } } },
      }),
      this.prisma.inquiry.count({ where }),
    ]);
    return { items, total };
  }

  @Get(':id')
  @RequirePermissions('inquiries:read')
  async get(@Param('id') id: string) {
    const row = await this.prisma.inquiry.findUnique({ where: { id }, include: { handledBy: { select: { id: true, name: true } } } });
    if (!row) throw new NotFoundException();
    return row;
  }

  @Patch(':id')
  @RequirePermissions('inquiries:update')
  async update(@Param('id') id: string, @Body() body: unknown, @CurrentUser() user: AuthUser, @ClientIp() ip?: string) {
    const data = sanitize(FIELDS, body, true);
    const row = await this.prisma.inquiry.update({ where: { id }, data: { ...data, handledById: user.id } as never });
    await this.audit.record({ user, action: 'inquiry.update', resource: 'inquiry', resourceId: id, meta: { fields: Object.keys(data) }, ip });
    return row;
  }

  @Delete(':id')
  @HttpCode(204)
  @RequirePermissions('inquiries:delete')
  async remove(@Param('id') id: string, @CurrentUser() user: AuthUser, @ClientIp() ip?: string) {
    await this.prisma.inquiry.delete({ where: { id } });
    await this.audit.record({ user, action: 'inquiry.delete', resource: 'inquiry', resourceId: id, ip });
  }
}
