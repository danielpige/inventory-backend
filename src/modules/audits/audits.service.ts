import { Injectable } from '@nestjs/common';
import { ILike } from 'typeorm';
import { Audit } from './entities/audit.entity';
import { AuditRepository } from './audit.repository';

@Injectable()
export class AuditsService {
  constructor(private readonly repo: AuditRepository) {}

  async findAll(): Promise<Audit[]> {
    return this.repo.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<Audit | null> {
    return this.repo.findOne({ where: { id } });
  }

  async search(term: string): Promise<Audit[]> {
    // Buscar por entidad o acción, con coincidencias parciales (case-insensitive)
    return this.repo.find({
      where: [
        { entity: ILike(`%${term}%`) },
        { action: ILike(`%${term}%`) },
        { userId: ILike(`%${term}%`) },
      ],
      order: { createdAt: 'DESC' },
    });
  }

  async findByEntity(entity: string): Promise<Audit[]> {
    return this.repo.find({
      where: { entity },
      order: { createdAt: 'DESC' },
    });
  }

  async findByUser(userId: string): Promise<Audit[]> {
    return this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }
}
