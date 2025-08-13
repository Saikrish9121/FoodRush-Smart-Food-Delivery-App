import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReviewForm from '../components/ReviewForm';
import './OrderConfirmation.css';

function OrderConfirmation() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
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
  }, [orderId]);

  if (loading) return <div style={{padding:40,textAlign:'center'}}>Loading order...</div>;
  if (error) return <div style={{padding:40,color:'#fc8019'}}>{error}</div>;

  return (
    <div style={{background:'#f8f8f8',minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'40px 0'}}>
      <div style={{background:'#fff',borderRadius:22,boxShadow:'0 2px 16px #0001',padding:'44px 32px',maxWidth:420,textAlign:'center'}}>
        <div style={{fontSize:62,lineHeight:1,marginBottom:16}}>✅</div>
        <h2 style={{color:'#fc8019',fontWeight:900,fontSize:'2rem',marginBottom:10}}>Order Confirmed!</h2>
        <div style={{fontSize:'1.15rem',marginBottom:18}}>Your order ID is:<br/><span style={{fontWeight:800,fontSize:'1.3rem',color:'#222'}}>{orderId}</span></div>
        {order && (
          <>
            <div style={{marginBottom:12,fontSize:'1.07rem',color:'#555'}}>Status: <b>{order.status}</b></div>
            <div style={{marginBottom:12,fontSize:'1.07rem',color:'#555'}}>Total: <b>₹{order.items && order.items.reduce((sum,i)=>sum+i.price*i.quantity,0)}</b></div>
            <div style={{marginBottom:12,fontSize:'1.07rem',color:'#555'}}>Items: {order.items && order.items.map(i => `${i.name} × ${i.quantity}`).join(', ')}</div>
          </>
        )}
        <div style={{marginBottom:22,fontSize:'1.1rem',color:'#555'}}>Estimated delivery time: <b>30–40 mins</b></div>
        {order && <button onClick={()=>navigate(`/track-order/${orderId}`)} style={{background:'#fc8019',color:'#fff',border:'none',borderRadius:8,padding:'12px 32px',fontWeight:800,fontSize:'1.1rem',marginTop:8,cursor:'pointer'}}>Track Order</button>}
        {/* Review Form logic */}
        {order && order.status === 'delivered' && !order.reviewed && (
          <ReviewForm restaurantId={order.restaurant_id} orderId={orderId} onSubmitted={()=>setOrder({...order, reviewed: true})} />
        )}
        {order && order.status === 'delivered' && order.reviewed && (
          <div style={{marginTop:18, color:'#48c479', fontWeight:700}}>Thank you for your review!</div>
        )}
      </div>
    </div>
  );
}

export default OrderConfirmation;
