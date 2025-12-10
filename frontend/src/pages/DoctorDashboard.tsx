import { useEffect, useState } from 'react';
import api from '../api';
import { Appointment, Availability, Doctor } from '../types';

export default function DoctorDashboard() {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [tab, setTab] = useState<'appointments' | 'availability'>('appointments');
  const [newSlot, setNewSlot] = useState({ date: '', startTime: '', endTime: '' });
  const [availabilities, setAvailabilities] = useState<Availability[]>([]);

  useEffect(() => {
    api.get('/doctors/me').then(res => {
      setDoctor(res.data);
      if (res.data?.id) {
        api.get(`/appointments/doctor/${res.data.id}`).then(r => setAppointments(r.data));
        api.get(`/availability/doctor/${res.data.id}`).then(r => setAvailabilities(r.data));
      }
    }).catch(() => {});
  }, []);

  const updateStatus = async (id: string, status: string) => {
    await api.put(`/appointments/${id}/status`, { status });
    setAppointments(appointments.map(a => a.id === id ? { ...a, status: status as any } : a));
  };

  const addSlot = async () => {
    if (!newSlot.date || !newSlot.startTime || !newSlot.endTime) return;
    const res = await api.post('/availability', newSlot);
    setAvailabilities([...availabilities, res.data]);
    setNewSlot({ date: '', startTime: '', endTime: '' });
  };

  const deleteSlot = async (id: string) => {
    await api.delete(`/availability/${id}`);
    setAvailabilities(availabilities.filter(a => a.id !== id));
  };

  const stats = {
    total: appointments.length,
    pending: appointments.filter(a => a.status === 'pending').length,
    approved: appointments.filter(a => a.status === 'approved').length,
    completed: appointments.filter(a => a.status === 'completed').length,
  };

  if (!doctor) return (
    <div className="card" style={{ textAlign: 'center', padding: 48, marginTop: 24 }}>
      <p style={{ fontSize: 48, marginBottom: 16 }}>👨‍⚕️</p>
      <h3>Doctor Profile Not Found</h3>
      <p style={{ color: '#64748b' }}>Make sure you're logged in as a doctor</p>
    </div>
  );

  return (
    <div style={{ marginTop: 24 }}>
      <div className="welcome-banner" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
        <h1>👨‍⚕️ Doctor Dashboard</h1>
        <p>Manage your appointments and availability</p>
      </div>

      <div className="grid" style={{ marginBottom: 24 }}>
        <div className="stat-card purple"><h3>{stats.total}</h3><p>📊 Total</p></div>
        <div className="stat-card pink"><h3>{stats.pending}</h3><p>⏳ Pending</p></div>
        <div className="stat-card blue"><h3>{stats.approved}</h3><p>✅ Approved</p></div>
        <div className="stat-card green"><h3>{stats.completed}</h3><p>🎉 Completed</p></div>
      </div>

      <div className="tabs">
        <div className={`tab ${tab === 'appointments' ? 'active' : ''}`} onClick={() => setTab('appointments')}>📋 Appointments</div>
        <div className={`tab ${tab === 'availability' ? 'active' : ''}`} onClick={() => setTab('availability')}>⏰ Manage Availability</div>
      </div>

      {tab === 'appointments' && (
        <div>
          {appointments.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              <p style={{ fontSize: 48, marginBottom: 16 }}>📋</p>
              <p style={{ color: '#64748b' }}>No appointments yet</p>
            </div>
          ) : appointments.map(apt => (
            <div key={apt.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ 
                  width: 50, height: 50, 
                  background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', 
                  borderRadius: 10, 
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontWeight: 700
                }}>
                  {apt.patient?.firstName?.[0]}{apt.patient?.lastName?.[0]}
                </div>
                <div>
                  <h3>{apt.patient?.firstName} {apt.patient?.lastName}</h3>
                  <p style={{ color: '#64748b', fontSize: 14 }}>📅 {apt.date} | ⏰ {apt.startTime} - {apt.endTime}</p>
                  {apt.notes && <p style={{ color: '#6366f1', fontSize: 13, marginTop: 4 }}>💬 {apt.notes}</p>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <span className={`badge badge-${apt.status}`}>{apt.status}</span>
                {apt.status === 'pending' && (
                  <>
                    <button className="btn btn-success" onClick={() => updateStatus(apt.id, 'approved')}>✅ Approve</button>
                    <button className="btn btn-danger" onClick={() => updateStatus(apt.id, 'rejected')}>❌ Reject</button>
                  </>
                )}
                {apt.status === 'approved' && (
                  <>
                    <button className="btn btn-primary" onClick={() => updateStatus(apt.id, 'completed')}>🎉 Complete</button>
                    <button className="btn btn-danger" onClick={() => updateStatus(apt.id, 'cancelled')}>❌ Cancel</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'availability' && (
        <div>
          <div className="card">
            <h3 style={{ marginBottom: 20 }}>➕ Add New Time Slot</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, alignItems: 'end' }}>
              <div><label>📅 Date</label><input type="date" value={newSlot.date} onChange={e => setNewSlot({ ...newSlot, date: e.target.value })} /></div>
              <div><label>🕐 Start</label><input type="time" value={newSlot.startTime} onChange={e => setNewSlot({ ...newSlot, startTime: e.target.value })} /></div>
              <div><label>🕐 End</label><input type="time" value={newSlot.endTime} onChange={e => setNewSlot({ ...newSlot, endTime: e.target.value })} /></div>
              <button className="btn btn-primary" onClick={addSlot}>➕ Add Slot</button>
            </div>
          </div>
          <div className="card">
            <h3 style={{ marginBottom: 20 }}>📅 Current Availability ({availabilities.length} slots)</h3>
            {availabilities.length === 0 ? (
              <p style={{ color: '#64748b', textAlign: 'center', padding: 24 }}>No slots configured. Add some above!</p>
            ) : availabilities.map(slot => (
              <div key={slot.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ fontWeight: 500 }}>📆 {slot.date} | 🕐 {slot.startTime} - {slot.endTime}</span>
                <button className="btn btn-danger" style={{ padding: '8px 16px' }} onClick={() => deleteSlot(slot.id)}>🗑️ Delete</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
