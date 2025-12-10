import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Specialty } from './specialty.entity';

@Injectable()
export class SpecialtiesService {
  constructor(@InjectRepository(Specialty) private repo: Repository<Specialty>) {}

  create(data: Partial<Specialty>) {
    return this.repo.save(this.repo.create(data));
  }

  findAll() {
    return this.repo.find({ relations: ['doctors'] });
  }

  findById(id: string) {
    return this.repo.findOne({ where: { id }, relations: ['doctors'] });
  }
}
