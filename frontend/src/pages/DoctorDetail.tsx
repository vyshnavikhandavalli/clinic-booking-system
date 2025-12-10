import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { Doctor, Availability } from '../types';

export default function DoctorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [slots, setSlots] = useState<Availability[]>([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<Availability | null>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get(`/doctors/${id}`).then(res => setDoctor(res.data));
    api.get(`/availability/doctor/${id}`).then(res => setSlots(res.data));
  }, [id]);

  const dates = [...new Set(slots.map(s => s.date))];
  const slotsForDate = slots.filter(s => s.date === selectedDate);

  const handleBook = async () => {
    if (!selectedSlot) return;
    setLoading(true);
    try {
      await api.post('/appointments', {
        doctorId: id,
        date: selectedSlot.date,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        notes
      });
      alert('🎉 Appointment booked successfully!');
      navigate('/appointments');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Booking failed');
    }
    setLoading(false);
  };

  if (!doctor) return (
    <div className="card" style={{ textAlign: 'center', padding: 48, marginTop: 24 }}>
      <p style={{ fontSize: 48 }}>⏳</p>
      <p>Loading doctor details...</p>
    </div>
  );

  return (
    <div style={{ marginTop: 24 }}>
      <div className="card" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', padding: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
          <div style={{ 
            width: 100, 
            height: 100, 
            background: 'rgba(255,255,255,0.2)', 
            borderRadius: '50%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            fontSize: 36,
            fontWeight: 700
          }}>
            {doctor.user?.firstName?.[0]}{doctor.user?.lastName?.[0]}
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: 28, marginBottom: 8 }}>Dr. {doctor.user?.firstName} {doctor.user?.lastName}</h1>
            {doctor.specialty && (
              <span style={{ background: 'rgba(255,255,255,0.2)', padding: '6px 16px', borderRadius: 20, fontSize: 14 }}>
                {doctor.specialty.name}
              </span>
            )}
            <p style={{ marginTop: 16, opacity: 0.9 }}>{doctor.bio || 'Experienced medical professional'}</p>
          </div>
          <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.1)', padding: 20, borderRadius: 16 }}>
            <p style={{ fontSize: 32, fontWeight: 700 }}>${doctor.consultationFee}</p>
            <p style={{ opacity: 0.8 }}>{doctor.consultationDuration} min session</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 20, fontSize: 20 }}>📅 Select Appointment Date</h3>
        {dates.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 32 }}>
            <p style={{ fontSize: 48, marginBottom: 16 }}>😔</p>
            <p style={{ color: '#64748b' }}>No available slots at the moment</p>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {dates.map(d => (
              <div 
                key={d} 
                className={`slot ${selectedDate === d ? 'selected' : ''}`} 
                onClick={() => { setSelectedDate(d); setSelectedSlot(null); }}
              >
                📆 {new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </div>
            ))}
          </div>
        )}

        {selectedDate && (
          <>
            <h3 style={{ margin: '24px 0 16px', fontSize: 20 }}>⏰ Select Time Slot</h3>
            <div className="slots">
              {slotsForDate.map(s => (
                <div 
                  key={s.id} 
                  className={`slot ${selectedSlot?.id === s.id ? 'selected' : ''}`} 
                  onClick={() => setSelectedSlot(s)}
                >
                  🕐 {s.startTime} - {s.endTime}
                </div>
              ))}
            </div>
          </>
        )}

        {selectedSlot && (
          <div style={{ marginTop: 24, padding: 24, background: '#f8fafc', borderRadius: 12 }}>
            <h3 style={{ marginBottom: 16 }}>📝 Booking Details</h3>
            <div style={{ marginBottom: 16 }}>
              <label>💬 Notes for the doctor (optional)</label>
              <textarea 
                value={notes} 
                onChange={e => setNotes(e.target.value)} 
                placeholder="Describe your symptoms or reason for visit..." 
                rows={3} 
              />
            </div>
            <div style={{ background: 'white', padding: 16, borderRadius: 10, marginBottom: 16 }}>
              <p><strong>📅 Date:</strong> {selectedSlot.date}</p>
              <p><strong>⏰ Time:</strong> {selectedSlot.startTime} - {selectedSlot.endTime}</p>
              <p><strong>💰 Fee:</strong> ${doctor.consultationFee}</p>
            </div>
            <button 
              className="btn btn-primary" 
              onClick={handleBook} 
              disabled={loading}
              style={{ width: '100%', padding: 16, fontSize: 16 }}
            >
              {loading ? '⏳ Booking...' : '✅ Confirm Booking'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
