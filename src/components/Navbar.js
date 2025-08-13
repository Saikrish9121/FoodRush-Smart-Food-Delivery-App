import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Navbar.css';

function Navbar() {
  const { pathname } = useLocation();
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser(payload);
      } catch {
        setUser(null);
      }
    } else {
      setUser(null);
    }
  }, []);

  const handleProfileClick = () => {
    navigate('/profile');
  };

  const handleLoginClick = () => {
    navigate('/login');
  };

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      width: '100%',
      background: '#fff',
      boxShadow: '0 -2px 12px #0002',
      display: 'flex',
      justifyContent: 'space-around',
      alignItems: 'center',
      height: 62,
      zIndex: 2000,
      borderTop: '1px solid #eee',
      fontFamily: 'Nunito,sans-serif',
      fontWeight: 700
    }}>
      <Link to="/" style={{textDecoration:'none',color:pathname==='/'?'#fc8019':'#444',display:'flex',flexDirection:'column',alignItems:'center',fontSize:20}}>
        <span role="img" aria-label="Home">🏠</span>
        <span style={{fontSize:12,marginTop:2}}>Home</span>
      </Link>
      <Link to="/products" style={{textDecoration:'none',color:pathname.startsWith('/products')?'#fc8019':'#444',display:'flex',flexDirection:'column',alignItems:'center',fontSize:20}}>
        <span role="img" aria-label="Search">🔍</span>
        <span style={{fontSize:12,marginTop:2}}>Search</span>
      </Link>
      <Link to="/checkout" style={{textDecoration:'none',color:pathname.startsWith('/checkout')?'#fc8019':'#444',display:'flex',flexDirection:'column',alignItems:'center',fontSize:20}}>
        <span role="img" aria-label="Cart">🛒</span>
        <span style={{fontSize:12,marginTop:2}}>Cart</span>
      </Link>
      <Link to="/profile" style={{textDecoration:'none',color:'#444',display:'flex',flexDirection:'column',alignItems:'center',fontSize:20}}>
        <span role="img" aria-label="Profile">{(typeof user === 'object' && user && user.email) ? user.email[0].toUpperCase() : '👤'}</span>
        <span style={{fontSize:12,marginTop:2}}>{(typeof user === 'object' && user && user.email) ? 'Profile' : 'Login'}</span>
      </Link>
    </nav>
  );
}

export default Navbar;
