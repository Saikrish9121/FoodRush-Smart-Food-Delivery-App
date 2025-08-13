import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Profile() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    setLoading(true);
    setError('');
    Promise.all([
      fetch('http://localhost:5000/api/profile', { headers: { 'Authorization': `Bearer ${token}` } })
        .then(res => {
          if (res.status === 401 || res.status === 403) {
            localStorage.removeItem('token');
            navigate('/login');
            return null;
          }
          if (!res.ok) throw new Error('Failed to load profile');
          return res.json();
        }),
      fetch('http://localhost:5000/api/reviews/me', { headers: { 'Authorization': `Bearer ${token}` } })
        .then(res => res.ok ? res.json() : [])
        .catch(() => [])
    ])
      .then(([profile, userReviews]) => {
        if (profile) {
          setUser({ id: profile.id, email: profile.email, name: profile.name });
          setOrders(profile.orders || []);
        }
        setReviews(Array.isArray(userReviews) ? userReviews : []);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to load profile');
        setLoading(false);
      });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };


  return (
    <div style={{background:'#f8f8f8',minHeight:'100vh',padding:'40px 0'}}>
      <div style={{background:'#fff',borderRadius:18,boxShadow:'0 2px 16px #0001',padding:'38px 28px',maxWidth:480,margin:'0 auto'}}>
        <h2 style={{color:'#fc8019',fontWeight:900,fontSize:'1.5rem',marginBottom:18}}>Profile</h2>
        {user ? (
          <>
            <div style={{display:'flex',flexDirection:'column',alignItems:'center',marginBottom:18}}>
              <div style={{width:74,height:74,borderRadius:'50%',background:user.avatarColor||'#fc8019',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontSize:36,fontWeight:900,marginBottom:10,boxShadow:'0 2px 8px #fc801933'}}>
                {user.email[0].toUpperCase()}
              </div>

              <button onClick={handleLogout} style={{margin:'10px 0 0 0',background:'#eee',color:'#fc8019',border:'none',borderRadius:8,padding:'8px 24px',fontWeight:700,cursor:'pointer'}}>Logout</button>
            </div>
            <h3 style={{fontWeight:800,fontSize:'1.12rem',margin:'18px 0 10px 0'}}>Order History</h3>
            {orders.length === 0 ? (
              <div style={{color:'#888',margin:'24px 0'}}>No orders yet.</div>
            ) : (
              <div style={{marginBottom:12}}>
                {orders.map((order, i) => (
                  <div key={i} style={{borderBottom:'1px solid #eee',padding:'10px 0'}}>
                    <div style={{fontWeight:700}}>Order #{order.id || order.orderId}</div>
                    <div style={{fontSize:'0.97rem',color:'#757575'}}>Total: ₹{order.total || (order.items && order.items.reduce((s,it)=>s+it.price*it.quantity,0))}</div>
                    <div style={{fontSize:'0.97rem',color:'#757575'}}>Items: {order.items && order.items.map(item=>item.name).join(', ')}</div>
                    <div style={{fontSize:'0.97rem',color:'#757575'}}>Date: {order.date || order.created_at}</div>
                    {order.status === 'delivered' && !order.reviewed && (
                      <button style={{marginTop:8,background:'#fc8019',color:'#fff',border:'none',borderRadius:8,padding:'6px 18px',fontWeight:700,cursor:'pointer',fontSize:'0.98rem'}} onClick={()=>navigate(`/order-confirmation/${order.id || order.orderId}`)}>Leave Review</button>
                    )}
                    {order.status === 'delivered' && order.reviewed && (
                      <span style={{marginLeft:10,color:'#48c479',fontWeight:600,fontSize:'0.97rem'}}>Reviewed</span>
                    )}
                  </div>
                ))}
              </div>
            )}
            <h3 style={{fontWeight:800,fontSize:'1.12rem',margin:'22px 0 10px 0'}}>Your Reviews</h3>
            {reviews.length === 0 ? (
              <div style={{color:'#888',margin:'18px 0'}}>No reviews yet.</div>
            ) : (
              <div style={{marginBottom:12}}>
                {reviews.map((review, i) => (
                  <div key={i} style={{borderBottom:'1px solid #eee',padding:'10px 0'}}>
                    <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:3}}>
                      {[1,2,3,4,5].map(star => (
                        <span key={star} style={{color:star<=review.rating?'#fc8019':'#bbb',fontSize:18}}>&#9733;</span>
                      ))}
                      <span style={{color:'#555',fontSize:'0.94rem',marginLeft:8}}>{review.restaurant_name || 'Restaurant'}</span>
                    </div>
                    <div style={{color:'#444',fontSize:'1rem',marginBottom:2}}>{review.text}</div>
                    <div style={{color:'#aaa',fontSize:'0.92rem'}}>{review.created_at ? new Date(review.created_at).toLocaleString() : ''}</div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div style={{color:'#888',margin:'24px 0'}}>Please <span style={{color:'#fc8019',cursor:'pointer'}} onClick={()=>navigate('/login')}>login</span> to view your profile.</div>
        )}
      </div>
    </div>
  );
}

export default Profile;
