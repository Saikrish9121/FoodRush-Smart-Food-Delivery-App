import React, { useState, useEffect } from 'react';
import ReviewAdminList from '../components/ReviewAdminList';

export default function AdminDashboard() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newRest, setNewRest] = useState({ name: '', logo: '', address: '', city: '', pincode: '', lat: '', lng: '' });
  const [logoPreview, setLogoPreview] = useState('');
  const [editingRest, setEditingRest] = useState(null);
  const [newDish, setNewDish] = useState({ name: '', price: '' });
  const [editDish, setEditDish] = useState({ restId: null, dishId: null, name: '', price: '' });

  // Fetch all restaurants on mount
  useEffect(() => {
    setLoading(true);
    const token = localStorage.getItem('token');
    fetch('http://localhost:5000/api/restaurants', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to load restaurants');
        return res.json();
      })
      .then(data => { setRestaurants(data); setLoading(false); })
      .catch(err => { setError('Failed to load restaurants'); setLoading(false); });
  }, []);

  // Handle photo upload
  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setNewRest({ ...newRest, logo: ev.target.result });
        setLogoPreview(ev.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Add Restaurant
  const addRestaurant = async () => {
    if (!newRest.name.trim() || !newRest.address.trim() || !newRest.city.trim() || !newRest.pincode.trim() || !newRest.logo) return;
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/restaurants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ ...newRest })
      });
      if (!res.ok) throw new Error('Failed to add restaurant');
      const data = await res.json();
      setRestaurants([...restaurants, data]);
      setNewRest({ name: '', logo: '', address: '', city: '', pincode: '', lat: '', lng: '' });
      setLogoPreview('');
      setLoading(false);
    } catch (err) {
      setError('Failed to add restaurant');
      setLoading(false);
    }
  };

  // Remove Restaurant
  const removeRestaurant = async (id) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/restaurants/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to remove restaurant');
      setRestaurants(restaurants.filter(r => r.id !== id));
      setLoading(false);
    } catch (err) {
      setError('Failed to remove restaurant');
      setLoading(false);
    }
  };

  // Add Dish
  const addDish = async (restId) => {
    if (!newDish.name.trim() || !newDish.price) return;
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/restaurants/${restId}/dishes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ name: newDish.name.trim(), price: Number(newDish.price), description: newDish.description || '', picture: newDish.picture || '' })
      });
      if (!res.ok) throw new Error('Failed to add dish');
      const data = await res.json();
      setRestaurants(restaurants.map(r => r.id === restId ? data : r));
      setNewDish({ name: '', price: '', description: '', picture: '' });
      setEditingRest(null);
      setLoading(false);
    } catch (err) {
      setError('Failed to add dish');
      setLoading(false);
    }
  };

  // Remove Dish
  const removeDish = async (restId, dishId) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/restaurants/${restId}/dishes/${dishId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to remove dish');
      const data = await res.json();
      setRestaurants(restaurants.map(r => r.id === restId ? data : r));
      setLoading(false);
    } catch (err) {
      setError('Failed to remove dish');
      setLoading(false);
    }
  };

  // Edit Dish
  const startEditDish = (restId, dish) => {
    setEditDish({ restId, dishId: dish.id, name: dish.name, price: dish.price, description: dish.description || '', picture: dish.picture || '' });
  };
  const saveEditDish = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/restaurants/${editDish.restId}/dishes/${editDish.dishId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ name: editDish.name, price: Number(editDish.price) })
      });
      const data = await res.json();
      setRestaurants(restaurants.map(r => r._id === editDish.restId ? data : r));
      setEditDish({ restId: null, dishId: null, name: '', price: '' });
      setLoading(false);
    } catch (err) {
      setError('Failed to edit dish');
      setLoading(false);
    }
  };


  // (Removed duplicate local-only versions of removeRestaurant, addDish, removeDish, startEditDish, saveEditDish. All actions now use API-based versions above.)

  return (
    <div style={{maxWidth:700,margin:'40px auto',padding:24,background:'#fff',borderRadius:18,boxShadow:'0 2px 16px #0002'}}>
      <h2 style={{color:'#fc8019',fontWeight:900,fontSize:'2rem',marginBottom:20}}>Admin Dashboard</h2>
      {/* Add Restaurant */}
      <div style={{display:'flex',flexDirection:'column',gap:12,marginBottom:24,background:'#fff7f0',padding:16,borderRadius:12}}>
        <div style={{display:'flex',gap:10,alignItems:'center'}}>
          <input value={newRest.name} onChange={e=>setNewRest({...newRest,name:e.target.value})} placeholder="Restaurant Name" style={{flex:1,padding:10,borderRadius:8,border:'1px solid #fc8019'}} />
          <input type="file" accept="image/*" onChange={handleLogoChange} style={{padding:8}} />
          {logoPreview && <img src={logoPreview} alt="Preview" style={{width:48,height:48,borderRadius:8,objectFit:'cover',border:'1px solid #eee'}} />}
        </div>
        <div style={{display:'flex',gap:10}}>
          <input value={newRest.address} onChange={e=>setNewRest({...newRest,address:e.target.value})} placeholder="Address" style={{flex:2,padding:10,borderRadius:8,border:'1px solid #fc8019'}} />
          <input value={newRest.city} onChange={e=>setNewRest({...newRest,city:e.target.value})} placeholder="City" style={{flex:1,padding:10,borderRadius:8,border:'1px solid #fc8019'}} />
          <input value={newRest.pincode} onChange={e=>setNewRest({...newRest,pincode:e.target.value})} placeholder="Pincode" style={{width:110,padding:10,borderRadius:8,border:'1px solid #fc8019'}} />
        </div>
        <div style={{display:'flex',gap:10}}>
          <input value={newRest.lat} onChange={e=>setNewRest({...newRest,lat:e.target.value})} placeholder="Latitude (optional)" style={{flex:1,padding:10,borderRadius:8,border:'1px solid #fc8019'}} />
          <input value={newRest.lng} onChange={e=>setNewRest({...newRest,lng:e.target.value})} placeholder="Longitude (optional)" style={{flex:1,padding:10,borderRadius:8,border:'1px solid #fc8019'}} />
        </div>
        <button onClick={addRestaurant} style={{background:'#fc8019',color:'#fff',border:'none',borderRadius:8,padding:'12px 0',fontWeight:700,cursor:'pointer',marginTop:6}}>Add Restaurant</button>
      </div>
      {/* Restaurant List */}
      {restaurants.map(rest => (
        <div key={rest.id} style={{border:'1px solid #eee',borderRadius:10,padding:18,marginBottom:18}}>
          <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:18}}>
            <div style={{display:'flex',alignItems:'flex-start',gap:14}}>
              <img src={rest.logo || 'https://via.placeholder.com/56x56?text=No+Logo'} alt="Logo" style={{width:56,height:56,borderRadius:8,objectFit:'cover',border:'1px solid #eee',background:'#fafafa'}} />
              <div>
                <div style={{fontWeight:700,fontSize:'1.2rem',marginBottom:2}}>{rest.name}</div>
                <div style={{color:'#555',fontSize:'1rem',marginBottom:2}}>{rest.address}</div>
                <div style={{color:'#888',fontSize:'0.97rem'}}>{rest.city} {rest.pincode && `- ${rest.pincode}`}</div>
              </div>
            </div>
            <button onClick={()=>removeRestaurant(rest.id)} style={{background:'#fff7f0',color:'#fc8019',border:'1px solid #fc8019',borderRadius:8,padding:'6px 14px',fontWeight:700,cursor:'pointer'}}>Remove</button>
          </div>
          {/* Dishes */}
          <div style={{marginTop:12,marginBottom:8}}>
            <div style={{fontWeight:600,marginBottom:6}}>Dishes:</div>
            {rest.dishes.map(dish => (
              <div key={dish.id} style={{display:'flex',alignItems:'center',gap:10,marginBottom:6}}>
                {editDish.dishId === dish.id && editDish.restId === rest.id ? (
                  <>
                    <input value={editDish.name} onChange={e=>setEditDish({...editDish,name:e.target.value})} style={{padding:6,borderRadius:6,border:'1px solid #fc8019',width:120}} />
                    <input type="number" value={editDish.price} onChange={e=>setEditDish({...editDish,price:e.target.value})} style={{padding:6,borderRadius:6,border:'1px solid #fc8019',width:70}} />
                    <button onClick={saveEditDish} style={{background:'#fc8019',color:'#fff',border:'none',borderRadius:6,padding:'6px 14px',fontWeight:700,cursor:'pointer'}}>Save</button>
                  </>
                ) : (
                  <>
                    <span style={{minWidth:120,display:'inline-block'}}>{dish.name}</span>
                    <span style={{color:'#fc8019',fontWeight:700}}>₹{dish.price}</span>
                    <button onClick={()=>startEditDish(rest.id, dish)} style={{background:'#fff7f0',color:'#fc8019',border:'1px solid #fc8019',borderRadius:6,padding:'4px 10px',fontWeight:700,cursor:'pointer'}}>Edit</button>
                  </>
                )}
                <button onClick={()=>removeDish(rest.id, dish.id)} style={{background:'#fff7f0',color:'#fc8019',border:'1px solid #fc8019',borderRadius:6,padding:'4px 10px',fontWeight:700,cursor:'pointer'}}>Remove</button>
              </div>
            ))}
          </div>
          {/* Add Dish */}
          {editingRest === rest.id ? (
            <div style={{display:'flex',gap:10,marginTop:8}}>
              <input value={newDish.name} onChange={e=>setNewDish({...newDish,name:e.target.value})} placeholder="Dish Name" style={{padding:8,borderRadius:8,border:'1px solid #fc8019',flex:1}} />
              <input type="number" value={newDish.price} onChange={e=>setNewDish({...newDish,price:e.target.value})} placeholder="Price" style={{padding:8,borderRadius:8,border:'1px solid #fc8019',width:90}} />
              <button onClick={()=>addDish(rest.id)} style={{background:'#fc8019',color:'#fff',border:'none',borderRadius:8,padding:'8px 18px',fontWeight:700,cursor:'pointer'}}>Add</button>
              <button onClick={()=>setEditingRest(null)} style={{background:'#fff7f0',color:'#fc8019',border:'1px solid #fc8019',borderRadius:8,padding:'8px 18px',fontWeight:700,cursor:'pointer'}}>Cancel</button>
            </div>
          ) : (
            <button onClick={()=>setEditingRest(rest.id)} style={{background:'#fff7f0',color:'#fc8019',border:'1px solid #fc8019',borderRadius:8,padding:'8px 18px',fontWeight:700,cursor:'pointer',marginTop:8}}>Add Dish</button>
          )}
        </div>
      ))}
      {/* All Reviews Section */}
      <div style={{marginTop:40}}>
        <ReviewAdminList />
      </div>
    </div>
  );
}
