import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AppDataSource } from './database/data-source';
import { setupApp } from './setup-app';

async function bootstrap() {
  await AppDataSource.initialize()
    .then(() => console.log('Database connected successfully'))
    .catch((err) => {
      console.error('Database connection failed:', err);
      process.exit(1);
    });

  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  await setupApp(app);
}
bootstrap();
