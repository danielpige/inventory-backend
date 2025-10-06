import { Product } from './entities/product.entity';
import { BaseRepository } from '../../shared/repository/base.repository';
import { Injectable } from '@nestjs/common';
import { AppDataSource } from 'src/database/data-source';

@Injectable()
export class ProductRepository extends BaseRepository<Product> {
  constructor() {
    super(Product, AppDataSource.manager);
  }

  createQueryBuilderAliased(alias = 'product') {
    return this.createQueryBuilder(alias);
  }
}
