import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment, AppointmentStatus } from './appointment.entity';
import { AvailabilityService } from '../availability/availability.service';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment) private repo: Repository<Appointment>,
    private availabilityService: AvailabilityService,
  ) {}

  async create(data: { patientId: string; doctorId: string; date: string; startTime: string; endTime: string; notes?: string }) {
    const existing = await this.repo.findOne({ where: { doctorId: data.doctorId, date: data.date, startTime: data.startTime, status: AppointmentStatus.APPROVED } });
    if (existing) throw new BadRequestException('Slot already booked');
    return this.repo.save(this.repo.create(data));
  }

  findByPatient(patientId: string) {
    return this.repo.find({ where: { patientId }, relations: ['doctor', 'doctor.user', 'doctor.specialty'], order: { date: 'DESC' } });
  }

  findByDoctor(doctorId: string) {
    return this.repo.find({ where: { doctorId }, relations: ['patient'], order: { date: 'DESC' } });
  }

  findByDoctorAndDate(doctorId: string, date: string) {
    return this.repo.find({ where: { doctorId, date }, relations: ['patient'], order: { startTime: 'ASC' } });
  }

  findAll() {
    return this.repo.find({ relations: ['patient', 'doctor', 'doctor.user'], order: { date: 'DESC' } });
  }

  async findById(id: string) {
    const apt = await this.repo.findOne({ where: { id }, relations: ['patient', 'doctor', 'doctor.user'] });
    if (!apt) throw new NotFoundException('Appointment not found');
    return apt;
  }

  async updateStatus(id: string, status: AppointmentStatus) {
    await this.repo.update(id, { status });
    return this.findById(id);
  }

  async addMedicalNotes(id: string, medicalNotes: string) {
    await this.repo.update(id, { medicalNotes });
    return this.findById(id);
  }

  async cancel(id: string) {
    return this.updateStatus(id, AppointmentStatus.CANCELLED);
  }
}
