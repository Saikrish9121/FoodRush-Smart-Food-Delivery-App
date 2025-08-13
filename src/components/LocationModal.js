import React, { useState } from 'react';

export default function LocationModal({ initial, onSave, onClose }) {
  const [address, setAddress] = useState(initial?.address || '');
  const [pincode, setPincode] = useState(initial?.pincode || '');
  const [city, setCity] = useState(initial?.city || '');
  const [loading, setLoading] = useState(false);

  // Auto-fetch city when pincode changes
  const handlePincodeChange = async (val) => {
    setPincode(val);
    if (val.length === 6 && /^\d{6}$/.test(val)) {
      setLoading(true);
      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${val}`);
        const data = await res.json();
        if (data[0]?.Status === 'Success') {
          setCity(data[0].PostOffice[0].District);
        }
      } catch {}
      setLoading(false);
    }
  };

  return (
    <div style={{position:'fixed',top:0,left:0,right:0,bottom:0,zIndex:3000,background:'#0008',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <div style={{background:'#fff',borderRadius:14,padding:'32px 24px',minWidth:320,maxWidth:380,boxShadow:'0 4px 24px #0003',position:'relative'}}>
        <button onClick={onClose} style={{position:'absolute',top:12,right:18,fontSize:22,background:'none',border:'none',color:'#fc8019',cursor:'pointer'}}>&times;</button>
        <h2 style={{color:'#fc8019',fontWeight:900,fontSize:'1.2rem',marginBottom:18}}>Set Delivery Address</h2>
        <form onSubmit={e => {e.preventDefault(); onSave({address, pincode, city});}}>
          <div style={{marginBottom:16}}>
            <label style={{fontWeight:700}}>Address</label>
            <input value={address} onChange={e=>setAddress(e.target.value)} style={{width:'100%',padding:8,borderRadius:8,border:'1.5px solid #fc8019',marginTop:4}} placeholder="Flat/House, Area, Landmark" required />
          </div>
          <div style={{marginBottom:16}}>
            <label style={{fontWeight:700}}>Pincode</label>
            <input value={pincode} onChange={e=>handlePincodeChange(e.target.value)} style={{width:'100%',padding:8,borderRadius:8,border:'1.5px solid #fc8019',marginTop:4}} placeholder="6-digit Pincode" maxLength={6} required />
          </div>
          <div style={{marginBottom:18}}>
            <label style={{fontWeight:700}}>City</label>
            <input value={city} onChange={e=>setCity(e.target.value)} style={{width:'100%',padding:8,borderRadius:8,border:'1.5px solid #fc8019',marginTop:4}} placeholder="City" required />
            {loading && <span style={{color:'#fc8019',fontSize:'0.95rem'}}>Detecting city...</span>}
          </div>
          <button type="submit" style={{background:'#fc8019',color:'#fff',border:'none',borderRadius:8,padding:'10px 0',width:'100%',fontWeight:800,fontSize:'1.08rem',marginTop:10,cursor:'pointer'}}>Save Address</button>
        </form>
      </div>
    </div>
  );
}
