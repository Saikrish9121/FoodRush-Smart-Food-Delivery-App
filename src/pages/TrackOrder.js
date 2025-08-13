import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const statusSteps = [
  { label: 'Order Placed', icon: '📝' },
  { label: 'Preparing', icon: '👨‍🍳' },
  { label: 'Out for Delivery', icon: '🚗' },
  { label: 'Delivered', icon: '✅' }
];

function TrackOrder() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetch(`http://localhost:5000/api/orders`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to load order');
        return res.json();
      })
      .then(data => {
        const found = Array.isArray(data) ? data.find(o => String(o.id) === String(orderId)) : null;
        setOrder(found || null);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load order');
        setLoading(false);
      });
  }, [orderId, navigate]);

  if (loading) return <div style={{padding:40,textAlign:'center'}}>Loading order...</div>;
  if (error) return <div style={{padding:40,color:'#fc8019'}}>{error}</div>;
  if (!order) return <div style={{padding:40,textAlign:'center'}}>Order not found.</div>;

  // Map backend status to step
  const statusMap = {
    'pending': 0,
    'preparing': 1,
    'delivered': 3,
    'out_for_delivery': 2,
    'cancelled': 0
  };
  const step = statusMap[order.status] ?? 0;

  return (
    <div style={{background:'#f8f8f8',minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'40px 0'}}>
      <div style={{background:'#fff',borderRadius:22,boxShadow:'0 2px 16px #0001',padding:'44px 32px',maxWidth:420,textAlign:'center'}}>
        <h2 style={{color:'#fc8019',fontWeight:900,fontSize:'2rem',marginBottom:18}}>Track Your Order</h2>
        <div style={{fontSize:'1.15rem',marginBottom:18}}>Order ID: <span style={{fontWeight:800,fontSize:'1.15rem',color:'#222'}}>{orderId}</span></div>
        <div style={{margin:'28px 0 20px 0'}}>
          {statusSteps.map((s, idx) => (
            <div key={s.label} style={{display:'flex',alignItems:'center',gap:14,marginBottom:14,opacity: idx<=step ? 1 : 0.4}}>
              <span style={{fontSize:30}}>{s.icon}</span>
              <span style={{fontWeight:700,fontSize:'1.07rem',color: idx===step ? '#fc8019' : '#555'}}>{s.label}</span>
              {idx < step && <span style={{color:'#48c479',fontWeight:700}}>&#10003;</span>}
            </div>
          ))}
        </div>
        <div style={{margin:'22px 0',height:8,background:'#eee',borderRadius:5,overflow:'hidden'}}>
          <div style={{height:'100%',background:'#fc8019',width:`${(step/(statusSteps.length-1))*100}%`,transition:'width 1s'}}></div>
        </div>
        <div style={{fontSize:'1.07rem',color:'#555',marginBottom:18}}>
          {order.status === 'delivered' ? 'Order delivered. Enjoy your meal!' : 'Hang tight! Your food is on the way.'}
        </div>
        <button onClick={()=>navigate('/')} style={{background:'#fc8019',color:'#fff',border:'none',borderRadius:8,padding:'12px 32px',fontWeight:800,fontSize:'1.1rem',marginTop:8,cursor:'pointer'}}>Go to Home</button>
      </div>
    </div>
  );
}

export default TrackOrder;
