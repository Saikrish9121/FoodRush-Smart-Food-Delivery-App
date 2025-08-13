import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter email and password');
      return;
    }
    if (role === 'admin') {
      // Hardcoded admin credentials
      if (email === 'admin@foodrush.com' && password === 'admin123') {
        onLogin({ email, role });
        navigate('/admin');
      } else {
        setError('Invalid admin credentials');
      }
    } else {
      // User login: accept any email/password
      onLogin({ email, role });
      navigate('/profile');
    }
  };

  return (
    <div style={{background:'#f8f8f8',minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <div style={{background:'#fff',borderRadius:18,boxShadow:'0 2px 16px #0001',padding:'38px 28px',maxWidth:350,width:'100%'}}>
        <h2 style={{color:'#fc8019',fontWeight:900,fontSize:'1.6rem',marginBottom:18}}>Login</h2>
        <form onSubmit={handleLogin}>
          <div style={{marginBottom:18,display:'flex',justifyContent:'center',gap:16}}>
            <button type="button" onClick={()=>setRole('user')} style={{padding:'8px 20px',borderRadius:8,border: role==='user'?'2px solid #fc8019':'1px solid #ccc',background:role==='user'?'#fff7f0':'#fff',color: role==='user'?'#fc8019':'#555',fontWeight:700,cursor:'pointer'}}>User</button>
            <button type="button" onClick={()=>setRole('admin')} style={{padding:'8px 20px',borderRadius:8,border: role==='admin'?'2px solid #fc8019':'1px solid #ccc',background:role==='admin'?'#fff7f0':'#fff',color: role==='admin'?'#fc8019':'#555',fontWeight:700,cursor:'pointer'}}>Admin</button>
          </div>
          {role==='admin' && (
            <div style={{background:'#fff7f0',color:'#fc8019',padding:'6px 10px',borderRadius:6,marginBottom:12,fontSize:'0.98rem',textAlign:'center'}}>
              Demo admin: admin@foodrush.com / admin123
            </div>
          )}
          <input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} style={{width:'100%',padding:10,borderRadius:8,border:'1px solid #fc8019',marginBottom:14,fontSize:'1rem'}} />
          <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} style={{width:'100%',padding:10,borderRadius:8,border:'1px solid #fc8019',marginBottom:18,fontSize:'1rem'}} />
          {error && <div style={{color:'#fc8019',marginBottom:12}}>{error}</div>}
          <button type="submit" style={{background:'#fc8019',color:'#fff',border:'none',borderRadius:8,padding:'12px 0',fontWeight:800,fontSize:'1.1rem',width:'100%',cursor:'pointer'}}>Login</button>
        </form>
      </div>
    </div>
  );
}

export default Login;
