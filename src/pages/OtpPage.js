import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './LoginPage.css';

export default function OtpPage() {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const mobile = location.state?.mobile || '';

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, otp })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'OTP verification failed');
      if (data.needsEmail) navigate('/register', { state: { mobile } });
      else {
        localStorage.setItem('user', JSON.stringify(data.user));
        navigate('/');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-bg">
      <form className="login-card" onSubmit={handleVerify}>
        <h2>Enter OTP</h2>
        <div style={{marginBottom:8}}>OTP sent to <b>{mobile}</b></div>
        <input type="text" placeholder="Enter OTP" value={otp} onChange={e=>setOtp(e.target.value)} required />
        {error && <div className="error-msg">{error}</div>}
        <button type="submit" className="login-btn" disabled={loading}>{loading ? 'Verifying...' : 'Verify OTP'}</button>
      </form>
    </div>
  );
}
