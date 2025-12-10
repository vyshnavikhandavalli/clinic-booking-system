# Clinic Booking System

Full-stack appointment booking system with React, NestJS, and PostgreSQL.

## Setup

### 1. Database
```sql
CREATE DATABASE clinic_booking;
```

### 2. Backend
```bash
cd backend
npm install
npm run start:dev
```
Backend runs on http://localhost:3000

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on http://localhost:5173

### 4. Seed Data (Optional)
```bash
cd backend
npm run build
node dist/seed.js
```

## Default Credentials
- Admin: admin@clinic.com / password123

## Features
- Patient: Browse doctors, book appointments, view history
- Doctor: Manage availability, approve/reject appointments
- Admin: Manage specialties, create doctor profiles, view analytics

## API Endpoints
- POST /api/auth/register - Register patient
- POST /api/auth/login - Login
- GET /api/doctors - List doctors
- GET /api/availability/doctor/:id - Get doctor slots
- POST /api/appointments - Book appointment
- GET /api/appointments/my - My appointments
