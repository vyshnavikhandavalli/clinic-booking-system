export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'patient' | 'doctor' | 'admin';
}

export interface Specialty {
  id: string;
  name: string;
  description?: string;
}

export interface Doctor {
  id: string;
  userId: string;
  user: User;
  specialty?: Specialty;
  bio?: string;
  consultationDuration: number;
  consultationFee: number;
}

export interface Availability {
  id: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface Appointment {
  id: string;
  patientId: string;
  patient: User;
  doctorId: string;
  doctor: Doctor;
  date: string;
  startTime: string;
  endTime: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled' | 'completed';
  notes?: string;
  medicalNotes?: string;
  createdAt: string;
}
