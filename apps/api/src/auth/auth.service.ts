import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { AuditService } from '../common/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

/** Compared against when the email is unknown so response time doesn't reveal which accounts exist. */
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly redis: RedisService,
    private readonly audit: AuditService,
  ) {}

  get refreshTtlSeconds() {
    return Number(this.config.get('REFRESH_TTL_DAYS') ?? 7) * 24 * 3600;
  }

  private async loadUser(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: { role: { include: { permissions: { include: { permission: true } } } } },
    });
  }

  toProfile(user: NonNullable<Awaited<ReturnType<AuthService['loadUser']>>>) {
    const permissions = user.role.permissions.map((rp) => rp.permission.key);
    if (user.role.name === 'SUPER_ADMIN') permissions.push('*');
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role.name,
      preferredLocale: user.preferredLocale,
      permissions,
    };
  }

  private async issueTokens(userId: string, email: string) {
    const jti = randomUUID();
    const accessToken = await this.jwt.signAsync(
      { sub: userId, email, typ: 'access' },
      { secret: this.config.getOrThrow('JWT_ACCESS_SECRET'), expiresIn: (this.config.get('JWT_ACCESS_TTL') ?? '15m') as never },
    );
    const refreshToken = await this.jwt.signAsync(
      { sub: userId, jti, typ: 'refresh' },
      { secret: this.config.getOrThrow('JWT_REFRESH_SECRET'), expiresIn: this.refreshTtlSeconds },
    );
    await this.redis.set(`rt:${userId}:${jti}`, '1', this.refreshTtlSeconds);
    return { accessToken, refreshToken };
  }

  async login(email: string, password: string, ip?: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: { role: { include: { permissions: { include: { permission: true } } } } },
    });
    // constant-ish time: always run a bcrypt compare
    const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !ok || !user.isActive) {
      await this.audit.record({ user: null, action: 'auth.login_failed', resource: 'auth', meta: { email }, ip });
      throw new UnauthorizedException('Invalid email or password');
    }
    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    await this.audit.record({ user, action: 'auth.login', resource: 'auth', resourceId: user.id, ip });
    const tokens = await this.issueTokens(user.id, user.email);
    return { ...tokens, user: this.toProfile(user) };
  }

  /** Rotates the refresh token. Re-use of an already-rotated token revokes every session of that user. */
  async refresh(refreshToken: string | undefined) {
    if (!refreshToken) throw new UnauthorizedException('No refresh token');
    let payload: { sub: string; jti: string; typ?: string };
    try {
      payload = await this.jwt.verifyAsync(refreshToken, { secret: this.config.getOrThrow('JWT_REFRESH_SECRET') });
      if (payload.typ !== 'refresh') throw new Error('wrong type');
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
    const key = `rt:${payload.sub}:${payload.jti}`;
    const alive = await this.redis.get(key);
    if (!alive) {
      await this.revokeAll(payload.sub);
      throw new UnauthorizedException('Refresh token revoked');
    }
    await this.redis.del(key);
    const user = await this.loadUser(payload.sub);
    if (!user || !user.isActive) throw new UnauthorizedException('Account is disabled');
    const tokens = await this.issueTokens(user.id, user.email);
    return { ...tokens, user: this.toProfile(user) };
  }

  async logout(refreshToken: string | undefined) {
    if (!refreshToken) return;
    try {
      const p = await this.jwt.verifyAsync<{ sub: string; jti: string }>(refreshToken, {
        secret: this.config.getOrThrow('JWT_REFRESH_SECRET'),
      });
      await this.redis.del(`rt:${p.sub}:${p.jti}`);
    } catch {
      /* already invalid */
    }
  }

  async revokeAll(userId: string) {
    await this.redis.delPrefix(`rt:${userId}:`);
  }

  async me(userId: string) {
    const user = await this.loadUser(userId);
    if (!user) throw new UnauthorizedException();
    return this.toProfile(user);
  }

  async changePassword(userId: string, current: string, next: string, ip?: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !(await bcrypt.compare(current, user.passwordHash))) {
      throw new UnauthorizedException('Current password is incorrect');
    }
    await this.prisma.user.update({ where: { id: userId }, data: { passwordHash: await bcrypt.hash(next, 12) } });
    await this.revokeAll(userId);
    await this.audit.record({ user, action: 'auth.change_password', resource: 'user', resourceId: userId, ip });
  }
}
