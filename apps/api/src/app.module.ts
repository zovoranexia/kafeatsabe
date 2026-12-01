import { Controller, Get, Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_PIPE } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ApiTags } from '@nestjs/swagger';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuditModule } from './common/audit.service';
import { JwtAuthGuard, PermissionsGuard } from './common/guards';
import { Public } from './common/decorators';
import { PrismaExceptionFilter } from './common/prisma-exception.filter';
import { PrismaModule, PrismaService } from './prisma/prisma.service';
import { RedisModule, RedisService } from './redis/redis.service';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { PublicController } from './public/public.controller';
import { PublicService } from './public/public.service';
import { ScenesController } from './admin/scenes.controller';
import { TranslationsController } from './admin/translations.controller';
import { MediaController } from './admin/media.controller';
import { InquiriesController } from './admin/inquiries.controller';
import { UsersController } from './admin/users.controller';
import { RolesController } from './admin/roles.controller';
import { AuditController, SettingsController, StatsController } from './admin/misc.controllers';
import {
  EventsController,
  LocationsController,
  MenuCategoriesController,
  MenuItemsController,
  ServicesController,
} from './admin/content/content.controllers';

@ApiTags('health')
@Controller('health')
class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Public()
  @Get()
  async health() {
    const db = await this.prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
    const cache = await this.redis.ping();
    return { status: db && cache ? 'ok' : 'degraded', db, redis: cache, time: new Date().toISOString(), tz: 'Asia/Dili' };
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env', '../../.env'] }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    JwtModule.register({ global: true }),
    PrismaModule,
    RedisModule,
    AuditModule,
  ],
  controllers: [
    HealthController,
    AuthController,
    PublicController,
    ScenesController,
    TranslationsController,
    MediaController,
    InquiriesController,
    UsersController,
    RolesController,
    AuditController,
    SettingsController,
    StatsController,
    MenuCategoriesController,
    MenuItemsController,
    EventsController,
    LocationsController,
    ServicesController,
  ],
  providers: [
    AuthService,
    PublicService,
    { provide: APP_PIPE, useValue: new ValidationPipe({ whitelist: true, forbidNonWhitelisted: false, transform: true }) },
    { provide: APP_FILTER, useClass: PrismaExceptionFilter },
    // order matters: throttle → authenticate → authorise
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
  ],
})
export class AppModule {}
