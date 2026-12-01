import { Global, Injectable, Logger, Module, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

/**
 * Thin Redis wrapper used for refresh-token revocation and translation/scene caching.
 * Falls back to an in-process Map when REDIS_URL is not configured (single-instance dev only).
 */
@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly log = new Logger('Redis');
  private readonly client: Redis | null;
  private readonly mem = new Map<string, { value: string; expiresAt: number }>();

  constructor(config: ConfigService) {
    const url = config.get<string>('REDIS_URL');
    if (url) {
      this.client = new Redis(url, { maxRetriesPerRequest: 2, enableOfflineQueue: false });
      this.client.on('error', (e) => this.log.warn(`redis error: ${e.message}`));
    } else {
      this.client = null;
      this.log.warn('REDIS_URL not set — using in-memory store (not suitable for production).');
    }
  }

  async get(key: string): Promise<string | null> {
    if (this.client) return this.client.get(key);
    const hit = this.mem.get(key);
    if (!hit) return null;
    if (hit.expiresAt < Date.now()) {
      this.mem.delete(key);
      return null;
    }
    return hit.value;
  }

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    if (this.client) {
      await this.client.set(key, value, 'EX', ttlSeconds);
      return;
    }
    this.mem.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  }

  async del(key: string): Promise<void> {
    if (this.client) await this.client.del(key);
    else this.mem.delete(key);
  }

  /** Delete every key that starts with `prefix` (SCAN-based, safe for production). */
  async delPrefix(prefix: string): Promise<void> {
    if (!this.client) {
      for (const k of [...this.mem.keys()]) if (k.startsWith(prefix)) this.mem.delete(k);
      return;
    }
    let cursor = '0';
    do {
      const [next, keys] = await this.client.scan(cursor, 'MATCH', `${prefix}*`, 'COUNT', 200);
      cursor = next;
      if (keys.length) await this.client.del(...keys);
    } while (cursor !== '0');
  }

  /** Cache-aside helper that never lets a Redis outage break a public request. */
  async cached<T>(key: string, ttlSeconds: number, load: () => Promise<T>): Promise<T> {
    try {
      const hit = await this.get(key);
      if (hit) return JSON.parse(hit) as T;
    } catch {
      /* cache miss on error */
    }
    const value = await load();
    try {
      await this.set(key, JSON.stringify(value), ttlSeconds);
    } catch {
      /* ignore */
    }
    return value;
  }

  async ping(): Promise<boolean> {
    if (!this.client) return true;
    try {
      return (await this.client.ping()) === 'PONG';
    } catch {
      return false;
    }
  }

  async onModuleDestroy() {
    await this.client?.quit().catch(() => undefined);
  }
}

@Global()
@Module({ providers: [RedisService], exports: [RedisService] })
export class RedisModule {}
