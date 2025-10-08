import { Injectable, BadRequestException } from '@nestjs/common';
import { Product } from './entities/product.entity';
import { ProductRepository } from './product.repository';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto } from './dto/query-product.dto';
import { Page } from '../../common/interfaces/pagination.interface';
import * as fs from 'fs';
import * as csv from 'fast-csv';

@Injectable()
export class ProductsService {
  constructor(private readonly repo: ProductRepository) {}

  async create(data: CreateProductDto) {
    const product = this.repo.create(data);
    const saved = await this.repo.save(product);
    return saved;
  }

  async findOne(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  async update(id: string, dto: UpdateProductDto) {
    const before = await this.findOne(id);
    if (!before) throw new BadRequestException('Product not found');
    await this.repo.update(id, dto as any);
    const after = await this.findOne(id);
    return after;
  }

  async remove(id: string) {
    const before = await this.findOne(id);
    if (!before) throw new BadRequestException('Product not found');
    await this.repo.delete(id);
    return { deleted: true };
  }

  async search(query: QueryProductDto): Promise<Page<Product>> {
    const page = parseInt(query.page as any, 10) || 1;
    const limit = parseInt(query.limit as any, 10) || 10;
    const qb = this.repo.createQueryBuilder('p');

    if (query.search) {
      qb.andWhere('(p.name ILIKE :q OR p.category ILIKE :q)', {
        q: `%${query.search}%`,
      });
    }
    if (query.category) {
      qb.andWhere('p.category = :category', { category: query.category });
    }
    if (query.minPrice) {
      qb.andWhere('p.price >= :min', { min: parseFloat(query.minPrice) });
    }
    if (query.maxPrice) {
      qb.andWhere('p.price <= :max', { max: parseFloat(query.maxPrice) });
    }

    // sort
    if (query.sort) {
      const [field, dir] = query.sort.split(':');
      // whitelist fields for safety:
      const allowed = ['name', 'category', 'price', 'stock', 'createdAt'];
      if (allowed.includes(field))
        qb.orderBy(`p.${field}`, dir as 'ASC' | 'DESC');
    } else {
      qb.orderBy('p.createdAt', 'ASC');
    }

    return this.repo.paginate(qb, page, limit);
  }

  // CSV import (stream)
  async importCsv(filePath: string) {
    const errors: any[] = [];
    const imported: Product[] = [];

    return new Promise<{ imported: number; errors: any[] }>(
      (resolve, reject) => {
        const stream = fs.createReadStream(filePath);
        const parser = csv.parse({ headers: true, trim: true });

        let rowNumber = 1;

        stream
          .pipe(parser)
          .on('error', (err) => reject(err))
          .on('data', async (row) => {
            parser.pause();
            try {
              // map & validate row: here simple mapping, but you can use DTO + class-validator
              const dto = {
                name: row.name,
                category: row.category,
                price: parseFloat(row.price || '0'),
                stock: parseInt(row.stock || '0', 10),
              };
              // basic validation
              if (!dto.name || !dto.category) {
                errors.push({
                  rowNumber,
                  row,
                  error: 'Missing required fields',
                });
              } else {
                const product = this.repo.create(dto);
                const saved = await this.repo.save(product);
                imported.push(saved);
              }
            } catch (err) {
              errors.push({
                rowNumber,
                row,
                error: err.message || 'Unknown error',
              });
            } finally {
              rowNumber++;
              parser.resume();
            }
          })
          .on('end', async () => {
            resolve({ imported: imported.length, errors });
          });
      },
    );
  }

  // CSV export
  async exportCsv(stream: NodeJS.WritableStream, query?: QueryProductDto) {
    const rows = await this.search(query);

    const csvStream = csv.format({ headers: true });
    csvStream.pipe(stream);
    for (const r of rows.items) {
      csvStream.write({
        id: r.id,
        name: r.name,
        category: r.category,
        price: r.price,
        stock: r.stock,
      });
    }
    csvStream.end();
  }
}
