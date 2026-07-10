import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { DuplicateEmailException } from '../common/exceptions/domain.exceptions';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async create(
    email: string,
    hashedPassword: string,
    name?: string,
  ): Promise<User> {
    const existing = await this.findByEmail(email);
    if (existing) {
      throw new DuplicateEmailException(email);
    }

    const user = this.usersRepository.create({
      email,
      password: hashedPassword,
      name: name ?? null,
    });

    return this.usersRepository.save(user);
  }

  async setHashedRefreshToken(
    userId: string,
    hashedRefreshToken: string | null,
  ): Promise<void> {
    await this.usersRepository.update({ id: userId }, { hashedRefreshToken });
  }
}
