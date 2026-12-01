import { Global, Injectable, Logger, Module } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthUser } from './auth.types';

export interface AuditEntry {
  user?: Pick<AuthUser, 'id' | 'email'> | null;
  action: string;
  resource: string;
  resourceId?: string | null;
  meta?: Prisma.InputJsonValue;
  ip?: string;
}

/** Append-only audit trail. Never throws — an audit failure must not break the user's action. */
@Injectable()
export class AuditService {
  private readonly log = new Logger('Audit');
  constructor(private readonly prisma: PrismaService) {}

  async record(entry: AuditEntry): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId: entry.user?.id ?? null,
          userEmail: entry.user?.email ?? null,
          action: entry.action,
          resource: entry.resource,
          resourceId: entry.resourceId ?? null,
          meta: entry.meta,
          ip: entry.ip,
        },
      });
    } catch (e) {
      this.log.error(`Failed to write audit log: ${(e as Error).message}`);
    }
  }
}

@Global()
@Module({ providers: [AuditService], exports: [AuditService] })
export class AuditModule {}
