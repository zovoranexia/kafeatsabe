import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { resolve } from 'node:path';
import { AppModule } from './app.module';

// All timestamps are stored as UTC; keep the Node process on Dili time for logs / `new Date()` printing.
process.env.TZ = process.env.TZ || 'Asia/Dili';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bufferLogs: false });
  const config = app.get(ConfigService);

  for (const key of ['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET', 'DATABASE_URL']) {
    if (!config.get(key)) throw new Error(`Missing required environment variable ${key}`);
  }

  app.set('trust proxy', 1); // behind nginx / the Next.js proxy — real client IPs for throttling + audit
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cookieParser());
  app.setGlobalPrefix('api/v1');

  const origins = (config.get<string>('WEB_ORIGIN') ?? 'http://localhost:3000').split(',').map((s) => s.trim());
  app.enableCors({ origin: origins, credentials: true, methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'] });

  app.useStaticAssets(resolve(config.get<string>('UPLOAD_DIR') ?? './uploads'), {
    prefix: '/uploads',
    maxAge: '7d',
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  });

  if (config.get('NODE_ENV') !== 'production' || config.get('ENABLE_SWAGGER') === 'true') {
    const doc = SwaggerModule.createDocument(
      app,
      new DocumentBuilder()
        .setTitle('Kafe Atsabe API')
        .setDescription('Public content, authentication and backoffice administration. All times are UTC ISO-8601; clients render them in Asia/Dili.')
        .setVersion('1.0')
        .addBearerAuth()
        .build(),
    );
    SwaggerModule.setup('api/docs', app, doc);
  }

  app.enableShutdownHooks();
  const port = Number(config.get('PORT') ?? config.get('API_PORT') ?? 4000);
  await app.listen(port, '0.0.0.0');
  new Logger('Bootstrap').log(`API listening on :${port}  (docs: /api/docs)`);
}

bootstrap();
