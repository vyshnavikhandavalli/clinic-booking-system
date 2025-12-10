import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'vyshnavi2410@',
  database: 'clinic_booking',
  synchronize: true,
  entities: ['dist/**/*.entity.js'],
});

const doctorsData = [
  { email: 'dr.smith@clinic.com', firstName: 'John', lastName: 'Smith', specialty: 'Cardiology', bio: 'Board-certified cardiologist with 15+ years of experience in heart disease prevention and treatment.', fee: 200 },
  { email: 'dr.johnson@clinic.com', firstName: 'Sarah', lastName: 'Johnson', specialty: 'Dermatology', bio: 'Expert in skin care, acne treatment, and cosmetic dermatology procedures.', fee: 150 },
  { email: 'dr.williams@clinic.com', firstName: 'Michael', lastName: 'Williams', specialty: 'Neurology', bio: 'Specializing in headaches, epilepsy, and neurodegenerative disorders.', fee: 180 },
  { email: 'dr.brown@clinic.com', firstName: 'Emily', lastName: 'Brown', specialty: 'Pediatrics', bio: 'Caring pediatrician dedicated to childrens health from infancy to adolescence.', fee: 120 },
  { email: 'dr.davis@clinic.com', firstName: 'Robert', lastName: 'Davis', specialty: 'Orthopedics', bio: 'Sports medicine specialist with expertise in joint replacement and arthroscopy.', fee: 175 },
  { email: 'dr.miller@clinic.com', firstName: 'Jennifer', lastName: 'Miller', specialty: 'General Medicine', bio: 'Comprehensive primary care physician for all your general health needs.', fee: 100 },
  { email: 'dr.wilson@clinic.com', firstName: 'David', lastName: 'Wilson', specialty: 'Cardiology', bio: 'Interventional cardiologist specializing in minimally invasive heart procedures.', fee: 220 },
  { email: 'dr.moore@clinic.com', firstName: 'Lisa', lastName: 'Moore', specialty: 'Dermatology', bio: 'Skin cancer screening specialist and expert in treating chronic skin conditions.', fee: 160 },
  { email: 'dr.taylor@clinic.com', firstName: 'James', lastName: 'Taylor', specialty: 'Neurology', bio: 'Sleep disorder specialist and stroke prevention expert.', fee: 190 },
  { email: 'dr.anderson@clinic.com', firstName: 'Amanda', lastName: 'Anderson', specialty: 'Pediatrics', bio: 'Specializing in childhood development and behavioral pediatrics.', fee: 130 },
];

async function seed() {
  await AppDataSource.initialize();
  const hashedPassword = await bcrypt.hash('password123', 10);

  // Create admin
  await AppDataSource.query(`INSERT INTO users (id, email, password, "firstName", "lastName", role) VALUES (gen_random_uuid(), 'admin@clinic.com', $1, 'Admin', 'User', 'admin') ON CONFLICT (email) DO NOTHING`, [hashedPassword]);

  // Create patient
  await AppDataSource.query(`INSERT INTO users (id, email, password, "firstName", "lastName", role) VALUES (gen_random_uuid(), 'patient@clinic.com', $1, 'Mike', 'Wilson', 'patient') ON CONFLICT (email) DO NOTHING`, [hashedPassword]);

  // Create specialties
  const specialties = ['Cardiology', 'Dermatology', 'Neurology', 'Orthopedics', 'Pediatrics', 'General Medicine', 'Ophthalmology', 'ENT', 'Psychiatry', 'Gynecology'];
  for (const name of specialties) {
    await AppDataSource.query(`INSERT INTO specialties (id, name) VALUES (gen_random_uuid(), $1) ON CONFLICT (name) DO NOTHING`, [name]);
  }

  // Create doctors
  for (const doc of doctorsData) {
    await AppDataSource.query(`INSERT INTO users (id, email, password, "firstName", "lastName", role) VALUES (gen_random_uuid(), $1, $2, $3, $4, 'doctor') ON CONFLICT (email) DO NOTHING`, [doc.email, hashedPassword, doc.firstName, doc.lastName]);
    
    const user = await AppDataSource.query(`SELECT id FROM users WHERE email = $1`, [doc.email]);
    const specialty = await AppDataSource.query(`SELECT id FROM specialties WHERE name = $1`, [doc.specialty]);
    
    if (user.length && specialty.length) {
      const existing = await AppDataSource.query(`SELECT id FROM doctors WHERE "userId" = $1`, [user[0].id]);
      if (!existing.length) {
        await AppDataSource.query(`INSERT INTO doctors (id, "userId", "specialtyId", bio, "consultationDuration", "consultationFee") VALUES (gen_random_uuid(), $1, $2, $3, 30, $4)`, [user[0].id, specialty[0].id, doc.bio, doc.fee]);
      }
    }
  }


  // Create availability slots for all doctors (next 14 days)
  const doctors = await AppDataSource.query(`SELECT id FROM doctors`);
  const today = new Date();
  
  for (const doc of doctors) {
    for (let i = 1; i <= 14; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      
      const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];
      for (const time of slots) {
        const [h, m] = time.split(':');
        const endTime = `${h}:${parseInt(m) + 30 === 60 ? '00' : (parseInt(m) + 30).toString().padStart(2, '0')}`;
        const endHour = parseInt(m) + 30 === 60 ? (parseInt(h) + 1).toString().padStart(2, '0') : h;
        await AppDataSource.query(`INSERT INTO availabilities (id, "doctorId", date, "startTime", "endTime", "isAvailable") VALUES (gen_random_uuid(), $1, $2, $3, $4, true) ON CONFLICT DO NOTHING`, [doc.id, dateStr, time, `${endHour}:${endTime.split(':')[1]}`]);
      }
    }
  }

  console.log('✅ Seed completed!');
  console.log('');
  console.log('📋 Created accounts (password: password123):');
  console.log('   Admin:   admin@clinic.com');
  console.log('   Patient: patient@clinic.com');
  console.log('');
  console.log('👨‍⚕️ Doctors created:');
  doctorsData.forEach(d => console.log(`   Dr. ${d.firstName} ${d.lastName} - ${d.specialty} ($${d.fee})`));
  
  await AppDataSource.destroy();
}

seed().catch(console.error);
