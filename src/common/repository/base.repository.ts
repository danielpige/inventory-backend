import { Repository, SelectQueryBuilder } from 'typeorm';
import { Page, PageMeta } from '../interfaces/pagination.interface';

export class BaseRepository<T> extends Repository<T> {
  async paginate(
    qb: SelectQueryBuilder<T>,
    page = 1,
    limit = 10,
  ): Promise<Page<T>> {
    const take = Math.max(1, Math.min(100, limit));
    const skip = (Math.max(1, page) - 1) * take;

    qb = qb.skip(skip).take(take);

    const [items, total] = await qb.getManyAndCount();

    const meta: PageMeta = {
      totalItems: total,
      itemCount: items.length,
      itemsPerPage: take,
      totalPages: Math.ceil(total / take) || 1,
      currentPage: Math.max(1, page),
    };

    return { items, meta };
  }
}
