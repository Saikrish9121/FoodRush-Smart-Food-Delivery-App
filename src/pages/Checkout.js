import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Checkout.css';

function Checkout() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState('card');

  // state.cartItems: [{item, qty}], state.cartTotal, state.restaurant
  if (!state || !state.cartItems || state.cartItems.length === 0) {
    return <div style={{padding:40,textAlign:'center',color:'#888',fontSize:'1.2rem'}}>Your cart is empty. <br/> <button style={{marginTop:20,background:'#fc8019',color:'#fff',border:'none',borderRadius:8,padding:'10px 28px',fontWeight:700,cursor:'pointer'}} onClick={()=>navigate('/')}>Go Home</button></div>;
  }

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError('');
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    try {
      const res = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          restaurant_id: state.restaurant.id,
          items: state.cartItems.map(({item, qty}) => ({ dish_id: item.id, quantity: qty, price: item.price }))
        })
      });
      if (!res.ok) throw new Error('Failed to place order');
      const data = await res.json();
      navigate(`/order-confirmation/${data.order_id}`);
    } catch (err) {
      setError('Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{background:'#f8f8f8',minHeight:'100vh',padding:'32px 0'}}>
      <div style={{maxWidth:520,margin:'0 auto',background:'#fff',borderRadius:18,boxShadow:'0 2px 12px #0001',padding:'28px 22px'}}>
        <h2 style={{fontWeight:900,fontSize:'1.4rem',marginBottom:10,color:'#fc8019'}}>Checkout</h2>
        <div style={{marginBottom:24}}>
          <h3 style={{fontWeight:800,fontSize:'1.12rem',marginBottom:12}}>Order Summary</h3>
          {state.cartItems.map(({item, qty}) => (
            <div key={item.id} style={{display:'flex',alignItems:'center',gap:10,marginBottom:10}}>
              <img src={item.img} alt={item.name} style={{width:38,height:38,borderRadius:8,objectFit:'cover'}} />
              <div style={{flex:1}}>
                <div style={{fontWeight:700}}>{item.name}</div>
                <div style={{fontSize:'0.97rem',color:'#757575'}}>₹{item.price} × {qty}</div>
              </div>
              <div style={{fontWeight:700,fontSize:16}}>₹{item.price * qty}</div>
            </div>
          ))}
          <div style={{fontWeight:800,fontSize:'1.13rem',margin:'12px 0 0 0',textAlign:'right'}}>Total: ₹{state.cartTotal}</div>
        </div>
        <form onSubmit={e => { e.preventDefault(); handlePlaceOrder(); }}>
          <h3 style={{fontWeight:800,fontSize:'1.12rem',marginBottom:10}}>Delivery Address</h3>
          <input placeholder="Enter your address" value={address} onChange={e => setAddress(e.target.value)} required style={{width:'100%',padding:10,borderRadius:8,border:'1px solid #fc8019',marginBottom:18,fontSize:'1rem'}} />
          <h3 style={{fontWeight:800,fontSize:'1.12rem',marginBottom:10}}>Payment Method</h3>
          <div style={{display:'flex',gap:18,marginBottom:18}}>
            <label><input type="radio" checked={payment === 'card'} onChange={()=>setPayment('card')} /> Card</label>
            <label><input type="radio" checked={payment === 'upi'} onChange={()=>setPayment('upi')} /> UPI</label>
            <label><input type="radio" checked={payment === 'cod'} onChange={()=>setPayment('cod')} /> Cash on Delivery</label>
          </div>
          <button type="submit" style={{background:'#fc8019',color:'#fff',border:'none',borderRadius:8,padding:'12px 32px',fontWeight:800,fontSize:'1.1rem',width:'100%',cursor:'pointer'}}>Place Order</button>
        </form>
      </div>
    </div>
  );
}

export default Checkout;
