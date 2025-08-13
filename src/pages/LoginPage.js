import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [role, setRole] = useState('user'); // 'user' or 'admin'

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const url = role === 'admin' ? 'http://localhost:5000/api/admin/login' : 'http://localhost:5000/api/auth/login';
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Login failed');
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(role === 'admin' ? data.admin : data.user));
      navigate(role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to send OTP');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-bg">
      <form className="login-card" onSubmit={handleLogin}>
        <h2>FoodRush Login</h2>
        <div className="login-toggle">
          <button
            type="button"
            className={role==='user'?'active':''}
            onClick={()=>setRole('user')}
          >User Login</button>
          <button
            type="button"
            className={role==='admin'?'active':''}
            onClick={()=>setRole('admin')}
          >Admin Login</button>
        </div>
        <input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required />
        {error && <div className="error-msg">{error}</div>}
        <button type="submit" className="login-btn" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
        <div className="login-links">
          <span className="link" onClick={()=>navigate('/forgot-password')}>Forgot Password?</span>
          <span className="link" onClick={()=>navigate('/register')}>Register</span>
        </div>
        <div className="admin-link-row">
          <span>{role === 'admin' ? 'Not an admin?' : 'Are you an admin?'}</span>
          <button
            type="button"
            className="admin-btn"
            onClick={()=>setRole(role === 'admin' ? 'user' : 'admin')}
          >{role === 'admin' ? 'User Login' : 'Admin Login'}</button>
        </div>
      </form>
    </div>
  );
}
