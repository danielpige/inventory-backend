import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { join } from 'path';

// Cargar variables del .env
config();

const isTs = __filename.endsWith('.ts');

export const AppDataSource = new DataSource({
  type: process.env.DB_TYPE as any, // 'postgres'
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  entities: [join(__dirname, isTs ? '../**/*.entity.ts' : '../**/*.entity.js')],

  subscribers: [
    join(
      __dirname,
      isTs ? './subscribers/*.subscriber.ts' : './subscribers/*.subscriber.js',
    ),
  ],

  migrations: [
    join(__dirname, isTs ? './migrations/*.ts' : './migrations/*.js'),
  ],
  synchronize: process.env.DB_SYNCHRONIZE === 'true',
  logging: process.env.DB_LOGGING === 'true',
});
