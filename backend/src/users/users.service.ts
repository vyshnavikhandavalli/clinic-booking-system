import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  create(data: Partial<User>) {
    const user = this.repo.create(data);
    return this.repo.save(user);
  }

  findByEmail(email: string) {
    return this.repo.findOne({ where: { email } });
  }

  findById(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  findAll() {
    return this.repo.find({ select: ['id', 'email', 'firstName', 'lastName', 'phone', 'role', 'createdAt'] });
  }

  findPatients() {
    return this.repo.find({ where: { role: UserRole.PATIENT }, select: ['id', 'email', 'firstName', 'lastName', 'phone', 'createdAt'] });
  }

  async updateRole(id: string, role: UserRole) {
    await this.repo.update(id, { role });
    return this.findById(id);
  }
}
