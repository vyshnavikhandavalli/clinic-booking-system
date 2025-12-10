import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { DoctorsService } from '../doctors/doctors.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { UserRole } from '../users/user.entity';
import { AppointmentStatus } from './appointment.entity';

@Controller('appointments')
@UseGuards(JwtAuthGuard)
export class AppointmentsController {
  constructor(private service: AppointmentsService, private doctorsService: DoctorsService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll() { return this.service.findAll(); }

  @Get('my')
  async findMy(@Request() req) {
    if (req.user.role === UserRole.DOCTOR) {
      const doc = await this.doctorsService.findByUserId(req.user.id);
      return this.service.findByDoctor(doc.id);
    }
    return this.service.findByPatient(req.user.id);
  }

  @Get('doctor/:doctorId')
  findByDoctor(@Param('doctorId') doctorId: string, @Query('date') date?: string) {
    return date ? this.service.findByDoctorAndDate(doctorId, date) : this.service.findByDoctor(doctorId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.service.findById(id); }

  @Post()
  create(@Request() req, @Body() body: { doctorId: string; date: string; startTime: string; endTime: string; notes?: string }) {
    return this.service.create({ ...body, patientId: req.user.id });
  }

  @Put(':id/status')
  @UseGuards(RolesGuard)
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  updateStatus(@Param('id') id: string, @Body() body: { status: AppointmentStatus }) {
    return this.service.updateStatus(id, body.status);
  }

  @Put(':id/medical-notes')
  @UseGuards(RolesGuard)
  @Roles(UserRole.DOCTOR)
  addMedicalNotes(@Param('id') id: string, @Body() body: { medicalNotes: string }) {
    return this.service.addMedicalNotes(id, body.medicalNotes);
  }

  @Put(':id/cancel')
  cancel(@Param('id') id: string) { return this.service.cancel(id); }
}
