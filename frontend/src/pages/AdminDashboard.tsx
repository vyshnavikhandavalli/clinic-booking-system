import { useEffect, useState } from 'react';
import api from '../api';
import { Appointment, Specialty, User } from '../types';

export default function AdminDashboard() {
  const [tab, setTab] = useState<'overview' | 'appointments' | 'specialties' | 'doctors'>('overview');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [newSpecialty, setNewSpecialty] = useState({ name: '', description: '' });
  const [newDoctor, setNewDoctor] = useState({ userId: '', specialtyId: '', bio: '', consultationFee: '100' });

  useEffect(() => {
    api.get('/appointments').then(res => setAppointments(res.data)).catch(() => {});
    api.get('/specialties').then(res => setSpecialties(res.data));
    api.get('/users').then(res => setUsers(res.data)).catch(() => {});
  }, []);

  const addSpecialty = async () => {
    if (!newSpecialty.name) return;
    const res = await api.post('/specialties', newSpecialty);
    setSpecialties([...specialties, res.data]);
    setNewSpecialty({ name: '', description: '' });
  };

  const createDoctor = async () => {
    if (!newDoctor.userId) return;
    await api.post('/doctors', { ...newDoctor, consultationFee: parseFloat(newDoctor.consultationFee) });
    alert('🎉 Doctor profile created successfully!');
    setNewDoctor({ userId: '', specialtyId: '', bio: '', consultationFee: '100' });
  };

  const stats = {
    total: appointments.length,
    pending: appointments.filter(a => a.status === 'pending').length,
    approved: appointments.filter(a => a.status === 'approved').length,
    completed: appointments.filter(a => a.status === 'completed').length,
    cancelled: appointments.filter(a => a.status === 'cancelled').length,
    users: users.length,
    doctors: users.filter(u => u.role === 'doctor').length,
    patients: users.filter(u => u.role === 'patient').length,
  };

  return (
    <div style={{ marginTop: 24 }}>
      <div className="welcome-banner" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <h1>🔧 Admin Dashboard</h1>
        <p>Manage your clinic system</p>
      </div>

      <div className="tabs">
        <div className={`tab ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>📊 Overview</div>
        <div className={`tab ${tab === 'appointments' ? 'active' : ''}`} onClick={() => setTab('appointments')}>📋 Appointments</div>
        <div className={`tab ${tab === 'specialties' ? 'active' : ''}`} onClick={() => setTab('specialties')}>🏥 Specialties</div>
        <div className={`tab ${tab === 'doctors' ? 'active' : ''}`} onClick={() => setTab('doctors')}>👨‍⚕️ Create Doctor</div>
      </div>

      {tab === 'overview' && (
        <>
          <h3 style={{ marginBottom: 16 }}>📊 Appointment Statistics</h3>
          <div className="grid" style={{ marginBottom: 32 }}>
            <div className="stat-card purple"><h3>{stats.total}</h3><p>📊 Total Appointments</p></div>
            <div className="stat-card pink"><h3>{stats.pending}</h3><p>⏳ Pending</p></div>
            <div className="stat-card blue"><h3>{stats.approved}</h3><p>✅ Approved</p></div>
            <div className="stat-card green"><h3>{stats.completed}</h3><p>🎉 Completed</p></div>
          </div>
          <h3 style={{ marginBottom: 16 }}>👥 User Statistics</h3>
          <div className="grid">
            <div className="stat-card purple"><h3>{stats.users}</h3><p>👥 Total Users</p></div>
            <div className="stat-card blue"><h3>{stats.doctors}</h3><p>👨‍⚕️ Doctors</p></div>
            <div className="stat-card green"><h3>{stats.patients}</h3><p>🧑 Patients</p></div>
            <div className="stat-card pink"><h3>{specialties.length}</h3><p>🏥 Specialties</p></div>
          </div>
        </>
      )}

      {tab === 'appointments' && (
        <div>
          {appointments.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              <p style={{ fontSize: 48, marginBottom: 16 }}>📋</p>
              <p style={{ color: '#64748b' }}>No appointments in the system</p>
            </div>
          ) : appointments.map(apt => (
            <div key={apt.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <p style={{ fontWeight: 600 }}>
                    🧑 {apt.patient?.firstName} {apt.patient?.lastName} → 👨‍⚕️ Dr. {apt.doctor?.user?.firstName} {apt.doctor?.user?.lastName}
                  </p>
                  <p style={{ color: '#64748b', fontSize: 14 }}>📅 {apt.date} | ⏰ {apt.startTime} - {apt.endTime}</p>
                </div>
                <span className={`badge badge-${apt.status}`}>{apt.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'specialties' && (
        <div className="card">
          <h3 style={{ marginBottom: 20 }}>➕ Add New Specialty</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 16, alignItems: 'end', marginBottom: 32 }}>
            <div><label>🏥 Name</label><input placeholder="e.g., Cardiology" value={newSpecialty.name} onChange={e => setNewSpecialty({ ...newSpecialty, name: e.target.value })} /></div>
            <div><label>📝 Description</label><input placeholder="Brief description" value={newSpecialty.description} onChange={e => setNewSpecialty({ ...newSpecialty, description: e.target.value })} /></div>
            <button className="btn btn-primary" onClick={addSpecialty}>➕ Add</button>
          </div>
          <h3 style={{ marginBottom: 16 }}>📋 Existing Specialties ({specialties.length})</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {specialties.map(s => (
              <span key={s.id} style={{ background: 'linear-gradient(135deg, #e0e7ff, #c7d2fe)', padding: '8px 16px', borderRadius: 20, fontWeight: 500 }}>
                {s.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {tab === 'doctors' && (
        <div className="card">
          <h3 style={{ marginBottom: 20 }}>👨‍⚕️ Create Doctor Profile</h3>
          <div className="grid">
            <div>
              <label>👤 Select User</label>
              <select value={newDoctor.userId} onChange={e => setNewDoctor({ ...newDoctor, userId: e.target.value })}>
                <option value="">-- Select a user --</option>
                {users.filter(u => u.role !== 'doctor').map(u => (
                  <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.email})</option>
                ))}
              </select>
            </div>
            <div>
              <label>🏥 Specialty</label>
              <select value={newDoctor.specialtyId} onChange={e => setNewDoctor({ ...newDoctor, specialtyId: e.target.value })}>
                <option value="">-- Select specialty --</option>
                {specialties.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div><label>📝 Bio</label><textarea value={newDoctor.bio} onChange={e => setNewDoctor({ ...newDoctor, bio: e.target.value })} placeholder="Doctor's biography and experience..." rows={3} /></div>
          <div style={{ maxWidth: 200 }}><label>💰 Consultation Fee ($)</label><input type="number" value={newDoctor.consultationFee} onChange={e => setNewDoctor({ ...newDoctor, consultationFee: e.target.value })} /></div>
          <button className="btn btn-primary" onClick={createDoctor} style={{ marginTop: 8 }}>✅ Create Doctor Profile</button>
        </div>
      )}
    </div>
  );
}
