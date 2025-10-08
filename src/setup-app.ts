// src/setup-app.ts
import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Logger } from 'nestjs-pino';
import helmet from 'helmet';
import * as express from 'express';
import * as rTracer from 'cls-rtracer';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { IdempotencyInterceptor } from './common/interceptors/idempotency.interceptor';
import { RedisService } from './redis/redis.provider';

export async function setupApp(app: INestApplication): Promise<void> {
  const config = app.get(ConfigService);
  const logger = app.get(Logger);
  const redisService = app.get(RedisService);

  /** 🧱 Prefijo global */
  app.setGlobalPrefix('api');

  /** 🧰 Interceptores */
  app.useGlobalInterceptors(
    new ResponseInterceptor(),
    new IdempotencyInterceptor(redisService),
  );

  /** 🧠 Seguridad */
  app.use(helmet() as any);

  /** 🧾 JSON y URL limit */
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true, limit: '10kb' }));

  /** 🪪 Request Tracing (CLS) */
  app.use(rTracer.expressMiddleware());
  app.use((req, res, next) => {
    const id = rTracer.id();
    if (id) res.setHeader('X-Correlation-Id', id as string);
    next();
  });

  /** 🧩 CORS */
  const origins = config.get<string>('CORS_ORIGIN')?.split(',') ?? [];
  app.enableCors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (origins.includes(origin)) return callback(null, true);
      return callback(new Error('CORS not allowed'), false);
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders:
      'Content-Type, Authorization, X-Requested-With, X-Correlation-Id',
    credentials: true,
  });

  /** 🪵 Logger */
  app.useLogger(logger);

  /** 🚀 Start server */
  const port = config.get<number>('PORT') || 3000;
  await app.listen(port);

  logger.log(`✅ Application running on http://localhost:${port}/api/`);
}
