import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Availability } from './availability.entity';

@Injectable()
export class AvailabilityService {
  constructor(@InjectRepository(Availability) private repo: Repository<Availability>) {}

  create(data: Partial<Availability>) {
    return this.repo.save(this.repo.create(data));
  }

  findByDoctor(doctorId: string) {
    return this.repo.find({ where: { doctorId, isAvailable: true }, order: { date: 'ASC', startTime: 'ASC' } });
  }

  findByDoctorAndDate(doctorId: string, date: string) {
    return this.repo.find({ where: { doctorId, date, isAvailable: true }, order: { startTime: 'ASC' } });
  }

  async update(id: string, data: Partial<Availability>) {
    await this.repo.update(id, data);
    return this.repo.findOne({ where: { id } });
  }

  async delete(id: string) {
    const result = await this.repo.delete(id);
    if (result.affected === 0) throw new NotFoundException('Availability not found');
    return { deleted: true };
  }

  async markUnavailable(id: string) {
    return this.update(id, { isAvailable: false });
  }
}
