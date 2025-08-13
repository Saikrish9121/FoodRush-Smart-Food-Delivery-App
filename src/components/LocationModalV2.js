import React, { useState, useEffect } from 'react';
import MapPicker from './MapPicker';

const LABELS = ["Home", "Work", "Other"];

export default function LocationModalV2({ initial, onSave, onClose }) {
  const [house, setHouse] = useState(initial?.house || "");
  const [building, setBuilding] = useState(initial?.building || "");
  const [landmark, setLandmark] = useState(initial?.landmark || "");
  const [area, setArea] = useState(initial?.area || "");
  const [pincode, setPincode] = useState(initial?.pincode || "");
  const [city, setCity] = useState(initial?.city || "");
  const [label, setLabel] = useState(initial?.label || "Home");
  const [receiver, setReceiver] = useState(initial?.receiver || "");
  const [phone, setPhone] = useState(initial?.phone || "");
  const [loading, setLoading] = useState(false);
  const [coords, setCoords] = useState(initial?.lat && initial?.lng ? { lat: initial.lat, lng: initial.lng } : null);

  // Always show map picker if userCoords or browser geolocation is available, or allow manual pin drop
  useEffect(() => {
    if (!coords) {
      // Default to Hyderabad if nothing is set
      setCoords({ lat: 17.385044, lng: 78.486671 });
    }
  }, []);

  // On pin move, reverse geocode and fill partial details
  const handleMapPick = async ({ lat, lng }) => {
    setCoords({ lat, lng });
    setLoading(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await res.json();
      if (data.address) {
        setArea(data.address.suburb || data.address.neighbourhood || data.address.road || data.address.village || data.address.town || data.address.city || area);
        setPincode(data.address.postcode || pincode);
        setCity(data.address.city || data.address.town || data.address.village || city);
        setLandmark(data.address.amenity || data.address.attraction || landmark);
        setHouse(data.address.house_number || data.address.house || data.address['door_no'] || house);
      }
    } catch {}
    setLoading(false);
  };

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
    <div style={{position:'fixed',top:0,left:0,right:0,bottom:0,zIndex:3000,background:'#0008',display:'flex',alignItems:'center',justifyContent:'center'}} aria-modal="true" role="dialog">
      <div style={{background:'#fff',borderRadius:18,padding:'36px 32px 24px 32px',minWidth:320,maxWidth:540,boxShadow:'0 6px 36px #0003',position:'relative',maxHeight:'90vh',width:'96vw',display:'flex',flexDirection:'column'}}>
        <button onClick={onClose} style={{position:'absolute',top:14,right:22,fontSize:26,background:'none',border:'none',color:'#fc8019',cursor:'pointer',fontWeight:900}} aria-label="Close">&times;</button>
        <h2 style={{color:'#fc8019',fontWeight:900,fontSize:'1.28rem',marginBottom:22,letterSpacing:'-1px'}}>Set Delivery Address</h2>
        {coords && <MapPicker lat={coords.lat} lng={coords.lng} onPick={handleMapPick} style={{marginBottom:22}} />}
        <div style={{flex:1,overflowY:'auto',minHeight:0}}>
          <form id="addressForm" onSubmit={e => {e.preventDefault(); onSave({house, building, landmark, area, pincode, city, label, receiver, phone, lat: coords?.lat, lng: coords?.lng });}}>
          <div style={{display:'flex',columnGap:24,marginBottom:14,flexWrap:'wrap'}}>
            <div style={{flex:1,minWidth:140}}>
              <label style={{fontWeight:700}}>House No. & Floor</label>
              <input value={house} onChange={e=>setHouse(e.target.value)} style={{width:'100%',padding:8,borderRadius:8,border:'1.5px solid #fc8019',marginTop:4}} placeholder="House / Flat / Floor" required />
            </div>
            <div style={{flex:1,minWidth:140}}>
              <label style={{fontWeight:700}}>Building & Block No.</label>
              <input value={building} onChange={e=>setBuilding(e.target.value)} style={{width:'100%',padding:8,borderRadius:8,border:'1.5px solid #fc8019',marginTop:4}} placeholder="Building / Block" />
            </div>
          </div>
          <div style={{display:'flex',columnGap:24,marginBottom:14,flexWrap:'wrap'}}>
            <div style={{flex:1,minWidth:140,marginRight:12}}>
              <label style={{fontWeight:700}}>Landmark & Area Name <span style={{color:'#888',fontWeight:400}}>(Optional)</span></label>
              <input value={landmark} onChange={e=>setLandmark(e.target.value)} style={{width:'100%',padding:8,borderRadius:8,border:'1.5px solid #fc8019',marginTop:4}} placeholder="Landmark, Area (optional)" />
            </div>
            <div style={{flex:1,minWidth:140}}>
              <label style={{fontWeight:700}}>Area</label>
              <input value={area} onChange={e=>setArea(e.target.value)} style={{width:'100%',padding:8,borderRadius:8,border:'1.5px solid #fc8019',marginTop:4}} placeholder="Area / Locality" required />
            </div>
          </div>
          <div style={{display:'flex',columnGap:24,marginBottom:14,flexWrap:'wrap'}}>
            <div style={{flex:1,minWidth:140,marginRight:12}}>
              <label style={{fontWeight:700}}>Pincode</label>
              <input value={pincode} onChange={e=>handlePincodeChange(e.target.value)} style={{width:'100%',padding:8,borderRadius:8,border:'1.5px solid #fc8019',marginTop:4}} placeholder="6-digit Pincode" maxLength={6} required />
            </div>
            <div style={{flex:1,minWidth:140}}>
              <label style={{fontWeight:700}}>City</label>
              <input value={city} onChange={e=>setCity(e.target.value)} style={{width:'100%',padding:8,borderRadius:8,border:'1.5px solid #fc8019',marginTop:4}} placeholder="City" required />
              {loading && <span style={{color:'#fc8019',fontSize:'0.95rem'}}>Detecting city...</span>}
            </div>
          </div>
          <div style={{marginBottom:18}}>
            <label style={{fontWeight:700,marginBottom:6,display:'block'}}>Address Label</label>
            <div style={{display:'flex',gap:10}}>
              {LABELS.map(lab => (
              <label key={lab} style={{display:'flex',alignItems:'center',gap:6,cursor:'pointer',fontWeight:700,color:label===lab?'#fc8019':'#555',background:label===lab?'#fc801911':'none',padding:'6px 14px',borderRadius:8,marginRight:12}}>
                <input type="radio" checked={label===lab} onChange={()=>setLabel(lab)} style={{accentColor:'#fc8019',marginRight:6}} />
                {lab === 'Home' && <svg width="18" height="18" viewBox="0 0 24 24" fill="#fc8019" xmlns="http://www.w3.org/2000/svg"><rect x="7" y="13" width="10" height="7" rx="2"/><path d="M4 12L12 5l8 7" stroke="#fc8019" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>}
                {lab === 'Work' && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fc8019" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 3v4M8 3v4M2 13h20"/></svg>}
                {lab === 'Other' && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fc8019" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2C7.03 2 3 6.03 3 11c0 4.25 3.4 8.35 8.02 10.93a1.5 1.5 0 0 0 1.96 0C17.6 19.35 21 15.25 21 11c0-4.97-4.03-9-9-9zm0 17.3C8.14 16.09 5 12.6 5 11c0-3.87 3.13-7 7-7s7 3.13 7 7c0 1.6-3.14 5.09-7 8.3z" fill="#fc8019" fillOpacity=".18"/><circle cx="12" cy="11" r="3.2" fill="#fc8019" fillOpacity=".7" stroke="#fc8019" strokeWidth="1.2"/></svg>}
                {lab}
              </label>
            ))}
            </div>
          </div>
          <div style={{marginBottom:16,marginTop:8}}>
            <label style={{fontWeight:700}}>Receiver's Name</label>
            <input value={receiver} onChange={e=>setReceiver(e.target.value)} style={{width:'100%',padding:8,borderRadius:8,border:'1.5px solid #fc8019',marginTop:4}} placeholder="Full Name" required />
          </div>
          <div style={{marginBottom:22}}>
            <label style={{fontWeight:700}}>Receiver's Phone Number</label>
            <input value={phone} onChange={e=>setPhone(e.target.value.replace(/[^\d]/g, ''))} style={{width:'100%',padding:8,borderRadius:8,border:'1.5px solid #fc8019',marginTop:4}} placeholder="10-digit Mobile Number" maxLength={10} required />
          </div>
        </form>
        </div>
        {/* Sticky Save Button Footer */}
        <div style={{position:'sticky',bottom:0,left:0,right:0,background:'#fff',boxShadow:'0 -2px 16px #0001',padding:'14px 0 0 0',zIndex:10}}>
          <button
            type="submit"
            form="addressForm"
            style={{
              background:'#fc8019',color:'#fff',border:'none',borderRadius:8,padding:'14px 0',width:'100%',fontWeight:900,fontSize:'1.13rem',letterSpacing:'0.5px',cursor:'pointer',boxShadow:'0 2px 12px #fc801922',
            }}
          >Save Address</button>
        </div>
      </div>
    </div>
  );
}


