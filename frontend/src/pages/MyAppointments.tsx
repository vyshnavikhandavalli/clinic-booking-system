import { useEffect, useState } from 'react';
import api from '../api';
import { Appointment } from '../types';

export default function MyAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');

  useEffect(() => {
    api.get('/appointments/my').then(res => setAppointments(res.data));
  }, []);

  const handleCancel = async (id: string) => {
    if (confirm('Are you sure you want to cancel this appointment?')) {
      await api.put(`/appointments/${id}/cancel`);
      setAppointments(appointments.map(a => a.id === id ? { ...a, status: 'cancelled' } : a));
    }
  };

  const upcoming = appointments.filter(a => ['pending', 'approved'].includes(a.status));
  const past = appointments.filter(a => ['completed', 'cancelled', 'rejected'].includes(a.status));
  const display = tab === 'upcoming' ? upcoming : past;

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'pending': return '⏳';
      case 'approved': return '✅';
      case 'completed': return '🎉';
      case 'cancelled': return '❌';
      case 'rejected': return '🚫';
      default: return '📋';
    }
  };

  return (
    <div style={{ marginTop: 24 }}>
      <div className="welcome-banner" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
        <h1>📋 My Appointments</h1>
        <p>Track and manage your medical appointments</p>
      </div>

      <div className="tabs">
        <div className={`tab ${tab === 'upcoming' ? 'active' : ''}`} onClick={() => setTab('upcoming')}>
          📅 Upcoming ({upcoming.length})
        </div>
        <div className={`tab ${tab === 'past' ? 'active' : ''}`} onClick={() => setTab('past')}>
          📜 Past ({past.length})
        </div>
      </div>

      {display.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <p style={{ fontSize: 48, marginBottom: 16 }}>{tab === 'upcoming' ? '📅' : '📜'}</p>
          <h3>No {tab} appointments</h3>
          <p style={{ color: '#64748b' }}>{tab === 'upcoming' ? 'Book an appointment with a doctor' : 'Your past appointments will appear here'}</p>
        </div>
      ) : display.map(apt => (
        <div key={apt.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ 
              width: 60, 
              height: 60, 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
              borderRadius: 12, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'white',
              fontWeight: 700,
              fontSize: 18
            }}>
              {apt.doctor?.user?.firstName?.[0]}{apt.doctor?.user?.lastName?.[0]}
            </div>
            <div>
              <h3 style={{ marginBottom: 4 }}>Dr. {apt.doctor?.user?.firstName} {apt.doctor?.user?.lastName}</h3>
              <p style={{ color: '#6366f1', fontWeight: 500, fontSize: 14 }}>{apt.doctor?.specialty?.name}</p>
              <p style={{ color: '#64748b', fontSize: 14 }}>📅 {apt.date} | ⏰ {apt.startTime} - {apt.endTime}</p>
              {apt.notes && <p style={{ marginTop: 8, color: '#64748b', fontSize: 13 }}>💬 {apt.notes}</p>}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className={`badge badge-${apt.status}`}>{getStatusIcon(apt.status)} {apt.status}</span>
            {['pending', 'approved'].includes(apt.status) && (
              <button className="btn btn-danger" style={{ marginTop: 12, display: 'block' }} onClick={() => handleCancel(apt.id)}>
                ❌ Cancel
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
