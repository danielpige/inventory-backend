import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import * as rTracer from 'cls-rtracer';
import { Logger } from 'nestjs-pino';
import * as express from 'express';
import { AppDataSource } from './database/data-source';
import { ResponseInterceptor } from './shared/interceptors/response.interceptor';
import { IdempotencyInterceptor } from './shared/interceptors/idempotency.interceptor';
import { RedisService } from './redis/redis.provider';

async function bootstrap() {
  // DataBase connection
  await AppDataSource.initialize()
    .then(() => console.log('Database connected successfully'))
    .catch((err) => {
      console.error('Database connection failed:', err);
      process.exit(1);
    });

  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const config = app.get(ConfigService);

  // Response interceptor
  app.useGlobalInterceptors(new ResponseInterceptor());

  // Logger global (nestjs-pino)
  app.useLogger(app.get(Logger));

  // Helmet (headers seguros)
  app.use(helmet() as any);

  // Body parsers con límite de tamaño
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true, limit: '10kb' }));

  app.useGlobalInterceptors(new IdempotencyInterceptor(app.get(RedisService)));

  // Correlation ID con cls-rtracer
  app.use(rTracer.expressMiddleware());
  app.use((req, res, next) => {
    const id = rTracer.id();
    if (id) res.setHeader('X-Correlation-Id', id as string);
    next();
  });

  // Configuración de CORS
  const origins = config.get<string>('CORS_ORIGIN')?.split(',') ?? [];
  app.enableCors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true); // Postman/curl
      if (origins.includes(origin)) return callback(null, true);
      return callback(new Error('CORS not allowed'), false);
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders:
      'Content-Type, Authorization, X-Requested-With, X-Correlation-Id',
    credentials: true,
  });

  const port = config.get<number>('PORT') || 3000;
  await app.listen(port);

  app.get(Logger).log(`Application running on http://locahost:${port}/`);
}
bootstrap();
