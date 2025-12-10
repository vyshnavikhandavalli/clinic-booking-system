import { Controller, Get, Put, Param, Body, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { UserRole } from './user.entity';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll() {
    return this.usersService.findAll();
  }

  @Get('patients')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.DOCTOR)
  findPatients() {
    return this.usersService.findPatients();
  }

  @Put(':id/make-doctor')
  async makeDoctor(@Param('id') id: string) {
    return this.usersService.updateRole(id, UserRole.DOCTOR);
  }

  @Put(':id/make-admin')
  async makeAdmin(@Param('id') id: string) {
    return this.usersService.updateRole(id, UserRole.ADMIN);
  }
}
