import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Doctor } from './doctor.entity';

@Injectable()
export class DoctorsService {
  constructor(@InjectRepository(Doctor) private repo: Repository<Doctor>) {}

  create(data: Partial<Doctor>) {
    return this.repo.save(this.repo.create(data));
  }

  findAll() {
    return this.repo.find({ relations: ['user', 'specialty'] });
  }

  findBySpecialty(specialtyId: string) {
    return this.repo.find({ where: { specialtyId }, relations: ['user', 'specialty'] });
  }

  async findById(id: string) {
    const doc = await this.repo.findOne({ where: { id }, relations: ['user', 'specialty', 'availabilities'] });
    if (!doc) throw new NotFoundException('Doctor not found');
    return doc;
  }

  findByUserId(userId: string) {
    return this.repo.findOne({ where: { userId }, relations: ['user', 'specialty'] });
  }

  async update(id: string, data: Partial<Doctor>) {
    await this.repo.update(id, data);
    return this.findById(id);
  }
}
