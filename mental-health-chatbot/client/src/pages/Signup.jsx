import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { registerUser } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { Sparkles, AlertTriangle } from 'lucide-react';

export default function Signup() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim())        e.name = 'Name is required';
    if (!form.email.trim())       e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setApiError('');
    setLoading(true);
    try {
      const { data } = await registerUser(form);
      login(data.user, data.token);
      navigate('/chat');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div className="auth-page">
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      >
        <div className="auth-header">
          <div className="auth-icon">
            <img src="/logo.png" alt="MindEase" style={{ width: '36px', height: '36px', objectFit: 'contain' }} />
          </div>
          <h1 className="auth-title">Begin Your Journey</h1>
          <p className="auth-subtitle">Create your MindEase account — it's free</p>
        </div>

        {apiError && (
          <motion.div
            className="alert alert-error"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ marginBottom: '18px' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><AlertTriangle size={18} /> {apiError}</div>
          </motion.div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label" htmlFor="signup-name">Full Name</label>
            <input
              id="signup-name"
              className={`input ${errors.name ? 'input-error' : ''}`}
              type="text"
              placeholder="Muhammad Haseeb"
              value={form.name}
              onChange={update('name')}
            />
            {errors.name && <span className="error-msg">{errors.name}</span>}
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="signup-email">Email Address</label>
            <input
              id="signup-email"
              className={`input ${errors.email ? 'input-error' : ''}`}
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={update('email')}
            />
            {errors.email && <span className="error-msg">{errors.email}</span>}
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              className={`input ${errors.password ? 'input-error' : ''}`}
              type="password"
              placeholder="At least 6 characters"
              value={form.password}
              onChange={update('password')}
            />
            {errors.password && <span className="error-msg">{errors.password}</span>}
          </div>

          <button id="signup-submit" type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '4px' }} disabled={loading}>
            {loading ? <span className="spinner" /> : <><Sparkles size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} /> Create Account</>}
          </button>
        </form>

        <p className="auth-divider" style={{ marginTop: '24px' }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
