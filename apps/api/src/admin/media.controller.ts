import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { unlink } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { diskStorage } from 'multer';
import { AuditService } from '../common/audit.service';
import type { AuthUser } from '../common/auth.types';
import { ClientIp, CurrentUser, RequirePermissions } from '../common/decorators';
import { sanitize, type FieldSpec } from '../common/sanitize';
import { PrismaService } from '../prisma/prisma.service';

/** Allowed uploads. SVG is deliberately excluded (script injection). Extension comes from the MIME type, never the client filename. */
const ALLOWED: Record<string, { ext: string; kind: 'IMAGE' | 'VIDEO' | 'DOCUMENT' }> = {
  'image/jpeg': { ext: 'jpg', kind: 'IMAGE' },
  'image/png': { ext: 'png', kind: 'IMAGE' },
  'image/webp': { ext: 'webp', kind: 'IMAGE' },
  'image/avif': { ext: 'avif', kind: 'IMAGE' },
  'video/mp4': { ext: 'mp4', kind: 'VIDEO' },
  'video/webm': { ext: 'webm', kind: 'VIDEO' },
  'application/pdf': { ext: 'pdf', kind: 'DOCUMENT' },
};

export const uploadDir = (config: ConfigService) => resolve(config.get<string>('UPLOAD_DIR') ?? './uploads');

const META_FIELDS: FieldSpec = {
  title: { type: 'string', required: true, max: 200 },
  alt: { type: 'localized', max: 300 },
};

@ApiTags('admin · media')
@ApiBearerAuth()
@Controller('admin/media')
export class MediaController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly config: ConfigService,
  ) {
    mkdirSync(uploadDir(config), { recursive: true });
  }

  @Get()
  @RequirePermissions('media:read')
  list() {
    return this.prisma.mediaAsset.findMany({ orderBy: { createdAt: 'desc' }, take: 500 });
  }

  @Post()
  @RequirePermissions('media:create')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 25 * 1024 * 1024, files: 1 },
      storage: diskStorage({
        destination: (_req, _file, cb) => cb(null, resolve(process.env.UPLOAD_DIR ?? './uploads')),
        filename: (_req, file, cb) => cb(null, `${randomUUID()}.${ALLOWED[file.mimetype]?.ext ?? 'bin'}`),
      }),
      fileFilter: (_req, file, cb) =>
        ALLOWED[file.mimetype] ? cb(null, true) : cb(new BadRequestException('Unsupported file type (jpg, png, webp, avif, mp4, webm, pdf)'), false),
    }),
  )
  async upload(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() body: { title?: string },
    @CurrentUser() user: AuthUser,
    @ClientIp() ip?: string,
  ) {
    if (!file) throw new BadRequestException('file is required');
    const row = await this.prisma.mediaAsset.create({
      data: {
        kind: ALLOWED[file.mimetype].kind,
        title: (body?.title || file.originalname).slice(0, 200),
        url: `/uploads/${file.filename}`,
        fileName: file.filename,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        uploadedById: user.id,
      },
    });
    await this.audit.record({ user, action: 'media.upload', resource: 'media', resourceId: row.id, meta: { mime: file.mimetype, size: file.size }, ip });
    return row;
  }

  @Patch(':id')
  @RequirePermissions('media:update')
  async update(@Param('id') id: string, @Body() body: unknown, @CurrentUser() user: AuthUser, @ClientIp() ip?: string) {
    const data = sanitize(META_FIELDS, body, true);
    const row = await this.prisma.mediaAsset.update({ where: { id }, data: data as never });
    await this.audit.record({ user, action: 'media.update', resource: 'media', resourceId: id, ip });
    return row;
  }

  @Delete(':id')
  @HttpCode(204)
  @RequirePermissions('media:delete')
  async remove(@Param('id') id: string, @CurrentUser() user: AuthUser, @ClientIp() ip?: string) {
    const row = await this.prisma.mediaAsset.delete({ where: { id } });
    if (row.fileName) await unlink(join(uploadDir(this.config), row.fileName)).catch(() => undefined);
    await this.audit.record({ user, action: 'media.delete', resource: 'media', resourceId: id, ip });
  }
}
