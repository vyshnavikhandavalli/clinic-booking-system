import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { AvailabilityService } from './availability.service';
import { DoctorsService } from '../doctors/doctors.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { UserRole } from '../users/user.entity';

@Controller('availability')
export class AvailabilityController {
  constructor(private service: AvailabilityService, private doctorsService: DoctorsService) {}

  @Get('doctor/:doctorId')
  findByDoctor(@Param('doctorId') doctorId: string, @Query('date') date?: string) {
    return date ? this.service.findByDoctorAndDate(doctorId, date) : this.service.findByDoctor(doctorId);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.DOCTOR)
  async create(@Request() req, @Body() body: { date: string; startTime: string; endTime: string }) {
    const doctor = await this.doctorsService.findByUserId(req.user.id);
    return this.service.create({ ...body, doctorId: doctor.id });
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.DOCTOR)
  update(@Param('id') id: string, @Body() body: Partial<{ date: string; startTime: string; endTime: string; isAvailable: boolean }>) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.DOCTOR)
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}
