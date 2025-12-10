import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { Appointment, Specialty } from '../types';

export default function Dashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);

  useEffect(() => {
    api.get('/appointments/my').then(res => setAppointments(res.data.slice(0, 5))).catch(() => {});
    api.get('/specialties').then(res => setSpecialties(res.data));
  }, []);

  const upcoming = appointments.filter(a => ['pending', 'approved'].includes(a.status));
  const stats = {
    total: appointments.length,
    upcoming: upcoming.length,
    completed: appointments.filter(a => a.status === 'completed').length,
  };

  const getSpecialtyClass = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('cardio')) return 'cardiology';
    if (n.includes('derma')) return 'dermatology';
    if (n.includes('neuro')) return 'neurology';
    if (n.includes('ortho')) return 'orthopedics';
    if (n.includes('pedia')) return 'pediatrics';
    return 'general';
  };

  return (
    <div style={{ marginTop: 24 }}>
      <div className="welcome-banner">
        <h1>👋 Welcome back, {user?.firstName}!</h1>
        <p>Manage your health appointments with ease</p>
      </div>

      <div className="grid" style={{ marginBottom: 32 }}>
        <div className="stat-card purple">
          <h3>{stats.total}</h3>
          <p>📊 Total Appointments</p>
        </div>
        <div className="stat-card pink">
          <h3>{stats.upcoming}</h3>
          <p>📅 Upcoming</p>
        </div>
        <div className="stat-card green">
          <h3>{stats.completed}</h3>
          <p>✅ Completed</p>
        </div>
      </div>

      <div className="grid">
        <div className="card">
          <h3 style={{ marginBottom: 20, fontSize: 20 }}>🚀 Quick Actions</h3>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/doctors"><button className="btn btn-primary">🔍 Find a Doctor</button></Link>
            <Link to="/appointments"><button className="btn btn-info">📋 My Appointments</button></Link>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 20, fontSize: 20 }}>⏰ Upcoming Appointments</h3>
          {upcoming.length === 0 ? (
            <p style={{ color: '#64748b' }}>No upcoming appointments. Book one now!</p>
          ) : upcoming.map(apt => (
            <div key={apt.id} style={{ padding: '12px 0', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ color: '#1e293b' }}>Dr. {apt.doctor?.user?.lastName}</strong>
                <p style={{ fontSize: 14, color: '#64748b' }}>{apt.date} at {apt.startTime}</p>
              </div>
              <span className={`badge badge-${apt.status}`}>{apt.status}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <h3 style={{ marginBottom: 20, fontSize: 20 }}>🏥 Browse by Specialty</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {specialties.map(s => (
            <Link key={s.id} to={`/doctors?specialty=${s.id}`}>
              <span className={`specialty-tag ${getSpecialtyClass(s.name)}`}>{s.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
