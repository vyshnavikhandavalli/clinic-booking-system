import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/user.entity';

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService, private jwtService: JwtService) {}

  async register(data: { email: string; password: string; firstName: string; lastName: string; phone?: string; role?: UserRole }) {
    const existing = await this.usersService.findByEmail(data.email);
    if (existing) throw new ConflictException('Email already exists');
    const hashedPassword = await bcrypt.hash(data.password, 10);
    
    // Auto-detect role based on email prefix
    let role = UserRole.PATIENT;
    const emailLower = data.email.toLowerCase();
    if (emailLower.startsWith('dr.') || emailLower.startsWith('doctor.')) {
      role = UserRole.DOCTOR;
    } else if (emailLower.startsWith('admin.')) {
      role = UserRole.ADMIN;
    }
    
    const user = await this.usersService.create({ ...data, password: hashedPassword, role });
    return this.generateToken(user);
  }

  async login(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.password))) throw new UnauthorizedException('Invalid credentials');
    return this.generateToken(user);
  }

  private generateToken(user: any) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return { accessToken: this.jwtService.sign(payload), user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role } };
  }
}
