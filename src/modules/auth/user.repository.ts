// src/modules/auth/repository/user.repository.ts
import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/common/repository/base.repository';
import { User } from './entities/user.entity';
import { AppDataSource } from 'src/database/data-source';

@Injectable()
export class UserRepository extends BaseRepository<User> {
  constructor() {
    super(User, AppDataSource.manager);
  }

  async findByUserName(username: string) {
    return this.findOne({ where: { username } });
  }

  async findByUserEmail(email: string) {
    return this.findOne({ where: { email } });
  }

  async userExists(email: string, username: string) {
    return this.findOne({
      where: [{ email }, { username }],
    });
  }
}
