import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api';
import { Doctor, Specialty } from '../types';

export default function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSpecialty = searchParams.get('specialty') || '';

  useEffect(() => {
    api.get('/specialties').then(res => setSpecialties(res.data));
  }, []);

  useEffect(() => {
    const url = selectedSpecialty ? `/doctors?specialty=${selectedSpecialty}` : '/doctors';
    api.get(url).then(res => setDoctors(res.data));
  }, [selectedSpecialty]);

  const getGradient = (index: number) => {
    const gradients = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    ];
    return gradients[index % gradients.length];
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
  };

  return (
    <div style={{ marginTop: 24 }}>
      <div className="welcome-banner" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
        <h1>👨‍⚕️ Find Your Doctor</h1>
        <p>Browse our expert medical professionals</p>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <label style={{ fontSize: 16 }}>🔍 Filter by Specialty</label>
        <select 
          value={selectedSpecialty} 
          onChange={e => setSearchParams(e.target.value ? { specialty: e.target.value } : {})}
          style={{ maxWidth: 300 }}
        >
          <option value="">All Specialties</option>
          {specialties.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      <div className="grid">
        {doctors.map((doc, index) => (
          <div key={doc.id} className="doctor-card">
            <div className="doctor-card-header" style={{ background: getGradient(index) }}>
              <div className="doctor-avatar">{getInitials(doc.user?.firstName, doc.user?.lastName)}</div>
              <h3 style={{ fontSize: 20, marginBottom: 4 }}>Dr. {doc.user?.firstName} {doc.user?.lastName}</h3>
              {doc.specialty && (
                <span style={{ background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: 20, fontSize: 13 }}>
                  {doc.specialty.name}
                </span>
              )}
            </div>
            <div className="doctor-card-body">
              <p style={{ color: '#64748b', marginBottom: 16, minHeight: 48 }}>{doc.bio || 'Experienced medical professional'}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <p style={{ fontSize: 13, color: '#94a3b8' }}>Consultation Fee</p>
                  <span className="fee-tag">${doc.consultationFee}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: 13, color: '#94a3b8' }}>Duration</p>
                  <p style={{ fontWeight: 600, color: '#475569' }}>{doc.consultationDuration} min</p>
                </div>
              </div>
              <Link to={`/doctors/${doc.id}`}>
                <button className="btn btn-primary" style={{ width: '100%' }}>📅 Book Appointment</button>
              </Link>
            </div>
          </div>
        ))}
        {doctors.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            <p style={{ fontSize: 48, marginBottom: 16 }}>🔍</p>
            <h3>No doctors found</h3>
            <p style={{ color: '#64748b' }}>Try selecting a different specialty</p>
          </div>
        )}
      </div>
    </div>
  );
}
