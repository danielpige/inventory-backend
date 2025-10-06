import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { AuditsModule } from '../audits/audits.module';
import { DatabaseModule } from 'src/database/database.module';
import { ProductRepository } from './product.repository';

@Module({
  imports: [DatabaseModule, AuditsModule],
  controllers: [ProductsController],
  providers: [ProductsService, ProductRepository],
  exports: [ProductsService, ProductRepository],
})
export class ProductsModule {}
