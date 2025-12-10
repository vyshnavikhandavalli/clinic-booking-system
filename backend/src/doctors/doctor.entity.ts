import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { User } from '../users/user.entity';
import { Specialty } from '../specialties/specialty.entity';
import { Availability } from '../availability/availability.entity';
import { Appointment } from '../appointments/appointment.entity';

@Entity('doctors')
export class Doctor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ nullable: true })
  specialtyId: string;

  @ManyToOne(() => Specialty, { nullable: true })
  @JoinColumn({ name: 'specialtyId' })
  specialty: Specialty;

  @Column({ nullable: true })
  bio: string;

  @Column({ default: 30 })
  consultationDuration: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 100 })
  consultationFee: number;

  @OneToMany(() => Availability, (a) => a.doctor)
  availabilities: Availability[];

  @OneToMany(() => Appointment, (a) => a.doctor)
  appointments: Appointment[];
}
