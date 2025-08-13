import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, mobile })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to send reset link/OTP');
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-bg">
      <form className="login-card" onSubmit={handleSubmit}>
        <h2>Forgot Password</h2>
        <input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required />
        {error && <div className="error-msg">{error}</div>}
        {success && <div className="success-msg">Reset link sent! Check your email (simulated).</div>}
        <button type="submit" className="login-btn" disabled={loading}>{loading ? 'Sending...' : 'Send Reset Link'}</button>
        <div className="login-links">
          <span className="link" onClick={()=>navigate('/login')}>Login</span>
        </div>
      </form>
    </div>
  );
}
