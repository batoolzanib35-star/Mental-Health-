import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <nav className="navbar">
      <Link to="/chat" className="navbar-brand">
        <div className="brand-icon">
          <img src="/logo.png" alt="MindEase Logo" style={{ width: '22px', height: '22px', objectFit: 'contain' }} />
        </div>
        MindEase
      </Link>

      <div className="navbar-actions">
        {user ? (
          <>
            <div className="user-pill" title={user.email}>
              <div className="avatar">{initials}</div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                {user.name.split(' ')[0]}
              </span>
            </div>
            <button id="logout-btn" className="btn btn-ghost" onClick={handleLogout} style={{ padding: '8px 16px', fontSize: '0.82rem' }}>
              Sign Out
            </button>
          </>
        ) : (
          <>
            <Link to="/login"><button className="btn btn-ghost" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>Sign In</button></Link>
            <Link to="/signup"><button className="btn btn-primary" style={{ padding: '8px 18px', fontSize: '0.85rem' }}>Get Started</button></Link>
          </>
        )}
      </div>
    </nav>
  );
}
