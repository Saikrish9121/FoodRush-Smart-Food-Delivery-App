import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import CartButton from '../components/CartButton';
import ReviewList from '../components/ReviewList';
import './ProductDetail.css';

function RestaurantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(null);
  const [cart, setCart] = useState({}); // {itemId: qty}
  const [showCart, setShowCart] = useState(false);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    const token = localStorage.getItem('token');
    fetch(`http://localhost:5000/api/restaurants/${id}`, {
      headers: token ? { 'Authorization': `Bearer ${token}` } : {}
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to load restaurant');
        return res.json();
      })
      .then(data => {
        setRestaurant(data);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to load restaurant');
        setLoading(false);
      });
  }, [id]);

  if (loading) return (
    <div style={{background:'#f8f8f8',minHeight:'100vh',paddingBottom:40}}>
      <div style={{background:'#fff',borderRadius:'0 0 24px 24px',boxShadow:'0 2px 8px #0001',padding:'24px 18px 18px 18px',marginBottom:18}}>
        <div style={{width:'100%',maxWidth:520,height:180,background:'#eee',borderRadius:12,margin:'0 auto',display:'block',marginBottom:10,animation:'pulse 1.1s infinite alternate'}} />
        <div style={{height:28,width:'45%',background:'#eee',borderRadius:8,margin:'0 auto 10px auto',animation:'pulse 1.1s infinite alternate'}} />
        <div style={{height:18,width:'30%',background:'#eee',borderRadius:6,margin:'0 auto 12px auto',animation:'pulse 1.1s infinite alternate'}} />
      </div>
      <div style={{maxWidth:600,margin:'0 auto',background:'#fff',borderRadius:18,boxShadow:'0 2px 10px #0001',padding:'18px 12px'}}>
        <div style={{height:20,width:'30%',background:'#eee',borderRadius:6,margin:'0 0 24px 0',animation:'pulse 1.1s infinite alternate'}} />
        {[...Array(5)].map((_,i) => (
          <div key={i} style={{display:'flex',alignItems:'center',gap:16,marginBottom:20,borderBottom:'1px solid #eee',paddingBottom:12,opacity:0.85}}>
            <div style={{width:70,height:70,background:'#eee',borderRadius:12,animation:'pulse 1.1s infinite alternate'}} />
            <div style={{flex:1}}>
              <div style={{height:18,width:'60%',background:'#eee',borderRadius:6,marginBottom:6,animation:'pulse 1.1s infinite alternate'}} />
              <div style={{height:14,width:'40%',background:'#eee',borderRadius:6,marginBottom:10,animation:'pulse 1.1s infinite alternate'}} />
              <div style={{height:14,width:'35%',background:'#eee',borderRadius:6,marginBottom:6,animation:'pulse 1.1s infinite alternate'}} />
            </div>
            <div style={{width:60,height:34,background:'#eee',borderRadius:8,animation:'pulse 1.1s infinite alternate'}} />
          </div>
        ))}
      </div>
      <style>{`@keyframes pulse {0%{background:#eee;}100%{background:#f5f5f5;}}`}</style>
    </div>
  );

  if (error) return <div style={{padding:40,color:'#fc8019'}}>{error}</div>;
  if (!restaurant) return <div style={{padding:40}}>Loading restaurant...</div>;

  // Cart helpers
  const addToCart = (itemId) => setCart(c => ({...c, [itemId]: (c[itemId]||0) + 1}));
  const removeFromCart = (itemId) => setCart(c => {
    const qty = (c[itemId]||0)-1;
    if (qty <= 0) { const copy = {...c}; delete copy[itemId]; return copy; }
    return {...c, [itemId]: qty};
  });
  const cartCount = Object.values(cart).reduce((a,b) => a+b, 0);
  const cartItems = restaurant.menu.filter(i => cart[i.id]);
  const cartTotal = cartItems.reduce((sum, i) => sum + i.price * cart[i.id], 0);

  return (
    <div style={{background:'#f8f8f8',minHeight:'100vh',paddingBottom:40}}>
      {/* Banner & Info */}
      <div style={{background:'#fff',borderRadius:'0 0 24px 24px',boxShadow:'0 2px 8px #0001',padding:'24px 18px 18px 18px',marginBottom:18}}>
        <img src={restaurant.logo} alt={restaurant.name} style={{width:'100%',maxWidth:520,maxHeight:220,height:'auto',objectFit:'contain',borderRadius:12,margin:'0 auto',display:'block',marginBottom:10}} />
        <h2 style={{fontWeight:800,fontSize:'1.5rem',marginBottom:2}}>{restaurant.name}</h2>
        <div style={{color:'#757575',fontSize:'1rem',marginBottom:4}}>{restaurant.cuisine.join(', ')}</div>
        <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:6}}>
          <span style={{background:'#48c479',color:'#fff',borderRadius:6,padding:'2px 8px',fontWeight:600}}>&#9733; {restaurant.rating}</span>
          <span style={{color:'#555'}}>{restaurant.deliveryTime} mins</span>
        </div>
        <div style={{color:'#fc8019',fontWeight:700,fontSize:'1.05rem'}}>{restaurant.offers.join(' | ')}</div>
      </div>

      {/* Menu */}
      <div style={{maxWidth:600,margin:'0 auto',background:'#fff',borderRadius:18,boxShadow:'0 2px 10px #0001',padding:'18px 12px'}}>
        <h3 style={{fontWeight:700,marginBottom:14,fontSize:'1.15rem',color:'#222'}}>Menu</h3>
        {restaurant.menu.map(item => (
          <div key={item.id} style={{display:'flex',alignItems:'center',gap:16,marginBottom:20,borderBottom:'1px solid #eee',paddingBottom:12}}>
            <img src={item.img} alt={item.name} style={{width:90,height:90,maxWidth:120,maxHeight:120,objectFit:'contain',borderRadius:12,background:'#fff'}} />
            <div style={{flex:1}}>
              <div style={{fontWeight:700,fontSize:'1.07rem'}}>{item.name} {item.veg ? <span style={{color:'#48c479',fontSize:'1.1rem'}}>●</span> : <span style={{color:'#fc8019',fontSize:'1.1rem'}}>●</span>}</div>
              <div style={{fontSize:'0.97rem',color:'#757575',margin:'4px 0 6px 0'}}>{item.desc}</div>
              <div style={{fontWeight:600,fontSize:'1.02rem'}}>₹{item.price}</div>
            </div>
            <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:4}}>
              {cart[item.id] ? (
                <div style={{display:'flex',alignItems:'center',gap:6}}>
                  <button onClick={()=>removeFromCart(item.id)} style={{background:'#eee',color:'#fc8019',border:'none',borderRadius:6,padding:'0 10px',fontWeight:900,fontSize:20,cursor:'pointer'}}>-</button>
                  <span style={{fontWeight:700,fontSize:18}}>{cart[item.id]}</span>
                  <button onClick={()=>addToCart(item.id)} style={{background:'#fc8019',color:'#fff',border:'none',borderRadius:6,padding:'0 10px',fontWeight:900,fontSize:20,cursor:'pointer'}}>+</button>
                </div>
              ) : (
                <button onClick={()=>addToCart(item.id)} style={{background:'#fc8019',color:'#fff',border:'none',borderRadius:8,padding:'8px 18px',fontWeight:700,cursor:'pointer'}}>Add</button>
              )}
            </div>
          </div>
        ))}
      </div>
      <div style={{textAlign:'center',marginTop:32,marginBottom:40}}>
        <button onClick={() => navigate('/')} style={{background:'#fff',color:'#fc8019',border:'2px solid #fc8019',borderRadius:8,padding:'8px 32px',fontWeight:700,cursor:'pointer'}}>Back to Home</button>
      </div>
      {/* Reviews Section */}
      <ReviewList restaurantId={restaurant.id} />
      {/* Floating Cart Button */}
      <CartButton onClick={()=>setShowCart(true)} itemCount={cartCount} />
      {/* Cart Sidebar/Modal */}
      {showCart && (
        <div style={{position:'fixed',top:0,right:0,bottom:0,width:'100%',maxWidth:380,background:'#fff',boxShadow:'-4px 0 24px #0002',zIndex:2000,padding:'28px 18px',display:'flex',flexDirection:'column'}}>
          <div style={{fontWeight:800,fontSize:'1.2rem',marginBottom:14}}>Your Cart</div>
          {cartItems.length === 0 ? (
            <div style={{color:'#757575',margin:'40px 0',textAlign:'center'}}>Your cart is empty</div>
          ) : (
            <>
              {cartItems.map(item => (
                <div key={item.id} style={{display:'flex',alignItems:'center',gap:10,marginBottom:18}}>
                  <img src={item.img} alt={item.name} style={{width:48,height:48,borderRadius:8,objectFit:'cover'}} />
                  <div style={{flex:1}}>
                    <div style={{fontWeight:700}}>{item.name}</div>
                    <div style={{fontSize:'0.97rem',color:'#757575'}}>₹{item.price} × {cart[item.id]}</div>
                  </div>
                  <button onClick={()=>removeFromCart(item.id)} style={{background:'#eee',color:'#fc8019',border:'none',borderRadius:6,padding:'0 10px',fontWeight:900,fontSize:18,cursor:'pointer'}}>-</button>
                  <span style={{fontWeight:700,fontSize:17}}>{cart[item.id]}</span>
                  <button onClick={()=>addToCart(item.id)} style={{background:'#fc8019',color:'#fff',border:'none',borderRadius:6,padding:'0 10px',fontWeight:900,fontSize:18,cursor:'pointer'}}>+</button>
                </div>
              ))}
              <div style={{fontWeight:800,fontSize:'1.13rem',margin:'18px 0 0 0',textAlign:'right'}}>Total: ₹{cartTotal}</div>
              <button
                style={{marginTop:18,background:'#fc8019',color:'#fff',border:'none',borderRadius:8,padding:'12px 24px',fontWeight:800,fontSize:'1.1rem',width:'100%',cursor:'pointer'}}
                onClick={() => {
                  setShowCart(false);
                  navigate('/checkout', {
                    state: {
                      cartItems: cartItems.map(item => ({ item, qty: cart[item.id] })),
                      cartTotal,
                      restaurant: {
                        id: restaurant.id,
                        name: restaurant.name,
                        logo: restaurant.logo
                      }
                    }
                  });
                }}
              >Proceed to Checkout</button>
            </>
          )}
          <button onClick={()=>setShowCart(false)} style={{position:'absolute',top:10,right:18,background:'none',border:'none',fontSize:26,color:'#fc8019',cursor:'pointer'}}>&times;</button>
        </div>
      )}
    </div>
  );
}

export default RestaurantDetail;
