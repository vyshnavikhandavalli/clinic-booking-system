import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Doctors from './pages/Doctors';
import DoctorDetail from './pages/DoctorDetail';
import MyAppointments from './pages/MyAppointments';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';

function PrivateRoute({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: 48, marginBottom: 16 }}>⏳</p>
        <p>Loading...</p>
      </div>
    </div>
  );
  return user ? children : <Navigate to="/login" />;
}

export default function App() {
  const { user, logout } = useAuth();

  return (
    <>
      <nav className="nav">
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Link to="/" className="nav-brand">🏥 ClinicBook</Link>
          {user && (
            <>
              <Link to="/doctors">👨‍⚕️ Doctors</Link>
              <Link to="/appointments">📋 Appointments</Link>
              {user.role === 'doctor' && <Link to="/doctor-dashboard">⚕️ Doctor Panel</Link>}
              {user.role === 'admin' && <Link to="/admin">🔧 Admin</Link>}
            </>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {user ? (
            <>
              <span style={{ 
                color: 'white', 
                background: 'rgba(255,255,255,0.15)', 
                padding: '8px 16px', 
                borderRadius: 20,
                fontSize: 14,
                fontWeight: 500
              }}>
                👋 Hi, {user.firstName}
                <span style={{ 
                  marginLeft: 8, 
                  background: 'rgba(255,255,255,0.2)', 
                  padding: '2px 8px', 
                  borderRadius: 10,
                  fontSize: 11,
                  textTransform: 'uppercase'
                }}>
                  {user.role}
                </span>
              </span>
              <button className="btn btn-secondary" onClick={logout} style={{ padding: '8px 16px' }}>
                🚪 Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={{ 
                background: 'rgba(255,255,255,0.15)', 
                padding: '8px 20px', 
                borderRadius: 8,
                fontWeight: 500
              }}>Login</Link>
              <Link to="/register" style={{ 
                background: 'white', 
                color: '#6366f1', 
                padding: '8px 20px', 
                borderRadius: 8,
                fontWeight: 600
              }}>Register</Link>
            </>
          )}
        </div>
      </nav>
      <div className="container">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/doctors" element={<PrivateRoute><Doctors /></PrivateRoute>} />
          <Route path="/doctors/:id" element={<PrivateRoute><DoctorDetail /></PrivateRoute>} />
          <Route path="/appointments" element={<PrivateRoute><MyAppointments /></PrivateRoute>} />
          <Route path="/doctor-dashboard" element={<PrivateRoute><DoctorDashboard /></PrivateRoute>} />
          <Route path="/admin" element={<PrivateRoute><AdminDashboard /></PrivateRoute>} />
        </Routes>
      </div>
      <footer style={{ 
        textAlign: 'center', 
        padding: '24px', 
        color: '#64748b', 
        marginTop: 48,
        borderTop: '1px solid #e2e8f0'
      }}>
        <p>🏥 ClinicBook © 2024 | Your Health, Our Priority</p>
      </footer>
    </>
  );
}
