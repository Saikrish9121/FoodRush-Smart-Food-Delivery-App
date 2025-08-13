import React, { useEffect, useState } from 'react';
import './Home.css';
import LocationModalV2 from '../components/LocationModalV2';

const categories = [
  { name: 'Pizza', icon: '🍕' },
  { name: 'Biryani', icon: '🍲' },
  { name: 'Burgers', icon: '🍔' },
  { name: 'Desserts', icon: '🍰' },
  { name: 'Chinese', icon: '🥡' },
  { name: 'Rolls', icon: '🌯' },
  { name: 'South Indian', icon: '🍛' },
  { name: 'Juices', icon: '🥤' }
];

function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState(() => {
    const raw = localStorage.getItem('user_location');
    if (!raw) return { address: '', pincode: '', city: '', display: 'Your Location' };
    try {
      const obj = JSON.parse(raw);
      if (typeof obj === 'string') {
        // Migrate old string format to new object
        const locObj = { address: obj, pincode: '', city: '', display: obj };
        localStorage.setItem('user_location', JSON.stringify(locObj));
        return locObj;
      }
      return obj;
    } catch {
      // If invalid JSON, fallback and migrate
      const locObj = { address: raw, pincode: '', city: '', display: raw };
      localStorage.setItem('user_location', JSON.stringify(locObj));
      return locObj;
    }
  });
  const [locLoading, setLocLoading] = useState(false);
  const [userCoords, setUserCoords] = useState(() => {
    const coords = localStorage.getItem('user_coords');
    return coords ? JSON.parse(coords) : null;
  });
  const [showLocModal, setShowLocModal] = useState(false);


  useEffect(() => {
    setLoading(true);
    fetch('http://localhost:5000/api/restaurants')
      .then(res => res.json())
      .then(data => {
        if (!Array.isArray(data)) {
          setRestaurants([]);
        } else {
          setRestaurants(data);
        }
        setLoading(false);
      })
      .catch(err => { setError('Failed to load restaurants'); setLoading(false); });
  }, []);

  // Swiggy-style skeleton loader cards
  const skeletons = Array.from({length: 6});

  // Haversine distance in km
  function getDistance(lat1, lng1, lat2, lng2) {
    if (lat1 == null || lng1 == null || lat2 == null || lng2 == null) return 9999;
    const R = 6371;
    const dLat = (lat2-lat1) * Math.PI/180;
    const dLng = (lng2-lng1) * Math.PI/180;
    const a = Math.sin(dLat/2)*Math.sin(dLat/2) + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)*Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  // Restaurants within 3km
  const nearMeRestaurants = userCoords && restaurants.length > 0
    ? restaurants.filter(r => getDistance(userCoords.lat, userCoords.lng, r.lat, r.lng) <= 3)
    : [];

  // Filter restaurants by search
  const filteredRestaurants = restaurants.filter(rest => {
    const q = search.toLowerCase();
    return (
      rest.name.toLowerCase().includes(q) ||
      rest.cuisine.some(c => c.toLowerCase().includes(q)) ||
      (rest.menu && rest.menu.some(item => item.name.toLowerCase().includes(q)))
    );
  });

  return (
    <div className="home-page" style={{background:'#f5f5f5', minHeight:'100vh'}}>
      {/* Shared Container for Nav and Grid */}
      <div className="main-container" style={{maxWidth:1200,margin:'0 auto',padding:'0 12px',width:'100%'}}>
        {/* Location Bar */}
        <div className="location-bar" style={{background:'#fff',padding:'12px 0',boxShadow:'0 2px 8px #0001',display:'flex',alignItems:'center',gap:12,fontWeight:600,fontSize:'1.1rem',position:'sticky',top:0,zIndex:100}}>
          <span role="img" aria-label="location">📍</span> Deliver to 
          <span style={{color:'#fc8019',marginRight:8,cursor:'pointer',textDecoration:'underline',overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis',maxWidth:180,display:'inline-block'}} onClick={()=>setShowLocModal(true)}>{location.display || location.city || location.address || 'Your Location'}</span>
          <button onClick={() => {
            setLocLoading(true);
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              pos => {
                setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                localStorage.setItem('user_coords', JSON.stringify({ lat: pos.coords.latitude, lng: pos.coords.longitude }));
                fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`)
                  .then(res => res.json())
                  .then(data => {
                    // Prefer suburb, then city, then display_name fallback
                    let loc = data.address?.suburb || data.address?.neighbourhood || data.address?.city || data.address?.town || data.address?.village || data.address?.state_district || data.address?.state || data.address?.county || data.address?.road || data.display_name || `${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`;
                    // Always show modal after detection for correction
                    setLocLoading(false);
                    setShowLocModal({
                      address: '',
                      pincode: '',
                      city: '',
                      display: loc
                    });
                  }).catch(()=>setLocLoading(false));
              },
              () => setLocLoading(false)
            );
          } else {
            setLocLoading(false);
          }
        }} style={{background:'#fc8019',color:'#fff',border:'none',borderRadius:6,padding:'4px 12px',fontWeight:700,marginRight:12,cursor:'pointer',fontSize:'0.98rem'}} disabled={locLoading}>{locLoading ? 'Detecting...' : 'Use my location'}</button>
        <div style={{display:'flex',alignItems:'center',marginLeft:'auto',width:300,maxWidth:360,height:36,background:'#fff',borderRadius:8,border:'2px solid #fc8019',padding:'0 8px'}}>
          <span style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100%',fontSize:20,color:'#fc8019',pointerEvents:'none',marginRight:6}}>
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="9" cy="9" r="7" stroke="#fc8019" strokeWidth="2"/><line x1="14.2929" y1="14.7071" x2="18" y2="18.4142" stroke="#fc8019" strokeWidth="2" strokeLinecap="round"/></svg>
          </span>
          <input 
            className="search-bar" 
            placeholder="Search for restaurants or food" 
            value={search} 
            onChange={e=>setSearch(e.target.value)} 
            style={{
              border:'none',
              outline:'none',
              height:36,
              lineHeight:'36px',
              fontSize:'1rem',
              width:'100%',
              background:'transparent',
              boxSizing:'border-box',
              display:'block',
              padding:0,
              margin:0
            }}
            onFocus={e => e.target.parentNode.style.border = '2px solid #fc8019'}
            onBlur={e => e.target.parentNode.style.border = '2px solid #fc8019'}
          />
        </div>
      </div>

      {/* Hero Banner */}
      <div style={{background:'#fc8019',color:'#fff',padding:'36px 20px 24px 20px',borderRadius:'0 0 32px 32px',textAlign:'center',marginBottom:12}}>
        <h1 style={{fontFamily:'Nunito,sans-serif',fontWeight:900,letterSpacing:'-1px',fontSize:'2.2rem'}}>Order Food Online from Top Restaurants</h1>
        <div style={{fontSize:'1.1rem',marginTop:8}}>Fast delivery | Great offers | 1000+ options</div>
      </div>

      {/* Horizontal Categories */}
      <div style={{overflowX:'auto',whiteSpace:'nowrap',padding:'8px 0 18px 0',background:'#fff',margin:'0 0 18px 0',boxShadow:'0 2px 8px #0001'}}>
        <div style={{display:'flex',gap:18,padding:'0 18px'}}>
          {categories.map(cat => (
            <div key={cat.name} style={{display:'flex',flexDirection:'column',alignItems:'center',minWidth:72,cursor:'pointer'}}>
              <span style={{fontSize:'2rem'}}>{cat.icon}</span>
              <span style={{marginTop:4,fontWeight:600,fontSize:'0.95rem'}}>{cat.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Location Modal */}
      {showLocModal && (
        <LocationModalV2
          initial={typeof showLocModal === 'object' ? showLocModal : location}
          onSave={addr => {
            // Compose a nice display string for the bar
            const display = `${addr.house}, ${addr.building}${addr.landmark ? ', ' + addr.landmark : ''}${addr.area ? ', ' + addr.area : ''}${addr.city ? ', ' + addr.city : ''}${addr.pincode ? ' - ' + addr.pincode : ''} (${addr.label}) - ${addr.receiver}`;
            setLocation({ ...addr, display });
            localStorage.setItem('user_location', JSON.stringify({ ...addr, display }));
            setShowLocModal(false);
          }}
          onClose={() => setShowLocModal(false)}
        />
      )}
      {/* Near Me Section */}
      {userCoords && nearMeRestaurants.length > 0 && (
        <div style={{padding:'18px 12px 0 12px',maxWidth:1200,margin:'0 auto'}}>
          <h2 style={{margin:'0 0 18px 8px',fontWeight:800,fontSize:'1.3rem',color:'#222'}}>Restaurants Near Me (within 3 km)</h2>
          <div style={{
            display: nearMeRestaurants.length > 2 ? 'grid' : 'flex',
            gridTemplateColumns: nearMeRestaurants.length > 2 ? 'repeat(4, 1fr)' : undefined,
            flexWrap: nearMeRestaurants.length <= 2 ? 'wrap' : undefined,
            gap: 24,
            justifyContent: 'flex-start',
          }}>
            {nearMeRestaurants.map(rest => (
              <div key={rest.id} onClick={() => window.location.href = `/restaurant/${rest.id}`} style={{background:'#fff',borderRadius:18,boxShadow:'0 2px 10px #0001',padding:18,cursor:'pointer',transition:'box-shadow 0.15s',display:'flex',flexDirection:'column',alignItems:'flex-start',maxWidth:340,minWidth:270,flex:'1 1 270px'}}>
                <img src={rest.logo} alt={rest.name} style={{width:'100%',height:130,objectFit:'cover',borderRadius:14,marginBottom:10}} />
                <div style={{fontWeight:700,fontSize:'1.1rem',marginBottom:4}}>{rest.name}</div>
                <div style={{color:'#757575',fontSize:'0.97rem',marginBottom:6}}>{rest.cuisine.join(', ')}</div>
                <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:6}}>
                  <span style={{background:'#48c479',color:'#fff',borderRadius:6,padding:'2px 8px',fontWeight:600,fontSize:'0.93rem'}}>&#9733; {rest.rating}</span>
                  <span style={{color:'#555',fontSize:'0.95rem'}}>{rest.deliveryTime} mins</span>
                </div>
                <div style={{color:'#fc8019',fontWeight:700,fontSize:'0.99rem'}}>{rest.offers.join(' | ')}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Restaurant Grid */}
      <div style={{padding:'18px 0 80px 0'}}>
        <div style={{maxWidth:1200,margin:'0 auto',padding:'0 12px'}}>
          <h2 style={{margin:'0 0 18px 8px',fontWeight:800,fontSize:'1.3rem',color:'#222'}}>Restaurants Near You</h2>
          <div className="restaurant-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: 20,
            justifyContent: 'flex-start',
            width:'100%'
          }}>
            {loading
              ? skeletons.map((_, i) => (
                <div key={i} className="restaurant-card skeleton" style={{background:'#fff',borderRadius:18,boxShadow:'0 2px 10px #0001',padding:18,display:'flex',flexDirection:'column',alignItems:'flex-start',opacity:0.85,width:'100%'}}>
                  <div style={{width:'100%',height:130,background:'#eee',borderRadius:14,marginBottom:10,animation:'pulse 1.1s infinite alternate'}} />
                  <div style={{height:18,width:'70%',background:'#eee',borderRadius:6,marginBottom:6,animation:'pulse 1.1s infinite alternate'}} />
                  <div style={{height:14,width:'45%',background:'#eee',borderRadius:6,marginBottom:10,animation:'pulse 1.1s infinite alternate'}} />
                  <div style={{height:14,width:'35%',background:'#eee',borderRadius:6,marginBottom:8,animation:'pulse 1.1s infinite alternate'}} />
                  <div style={{height:14,width:'55%',background:'#eee',borderRadius:6,marginBottom:4,animation:'pulse 1.1s infinite alternate'}} />
                </div>
              ))
              : filteredRestaurants.length > 0 ? filteredRestaurants.map(rest => (
                <div key={rest.id} className="restaurant-card" onClick={() => window.location.href = `/restaurant/${rest.id}`} style={{background:'#fff',borderRadius:18,boxShadow:'0 2px 10px #0001',padding:18,cursor:'pointer',transition:'box-shadow 0.15s',display:'flex',flexDirection:'column',alignItems:'flex-start',width:'100%'}}>
                  <img src={rest.logo} alt={rest.name} style={{width:'100%',height:130,objectFit:'cover',borderRadius:14,marginBottom:10}} />
                  <div style={{fontWeight:700,fontSize:'1.1rem',marginBottom:4}}>{rest.name}</div>
                  <div style={{color:'#757575',fontSize:'0.97rem',marginBottom:6}}>{rest.cuisine.join(', ')}</div>
                  <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:6}}>
                    <span style={{background:'#48c479',color:'#fff',borderRadius:6,padding:'2px 8px',fontWeight:600,fontSize:'0.93rem'}}>&#9733; {rest.rating}</span>
                    <span style={{color:'#555',fontSize:'0.95rem'}}>{rest.deliveryTime} mins</span>
                  </div>
                  <div style={{color:'#fc8019',fontWeight:700,fontSize:'0.99rem'}}>{rest.offers.join(' | ')}</div>
                </div>
              )) : (
                <div style={{padding:40,textAlign:'center',color:'#888',fontSize:'1.1rem'}}>No restaurants found for your search.</div>
              )}
          </div>
        </div>
      </div>
        {/* Swiggy-like Mobile Responsive CSS */}
        <style>{`
@keyframes pulse {0%{background:#eee;}100%{background:#f5f5f5;}}

.main-container {
  width: 100vw;
  box-sizing: border-box;
  padding: 0 8px;
}
.location-bar {
  position: sticky;
  top: 0;
  z-index: 100;
  padding: 10px 0;
  font-size: 1rem;
}
.restaurant-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
  width: 100%;
}
.restaurant-card {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  margin: 0;
  box-sizing: border-box;
}
.categories-bar {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  display: flex;
  gap: 12px;
  padding: 8px 0 18px 0;
  background: #fff;
  margin: 0 0 18px 0;
  box-shadow: 0 2px 8px #0001;
}
.categories-bar > div {
  min-width: 72px;
  flex: 0 0 auto;
  text-align: center;
}
/* Bottom nav bar for mobile */
@media (max-width: 600px) {
  .main-container { padding: 0 4px; }
  .location-bar { font-size: 0.97rem; padding: 8px 0; }
  .restaurant-grid { grid-template-columns: 1fr; gap: 10px; }
  .restaurant-card { padding: 10px; }
  .bottom-nav {
    display: flex;
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100vw;
    background: #fff;
    border-top: 1px solid #eee;
    box-shadow: 0 -2px 8px #0001;
    z-index: 1000;
    justify-content: space-around;
    align-items: center;
    height: 54px;
  }
  .bottom-nav .nav-item {
    flex: 1;
    text-align: center;
    color: #fc8019;
    font-size: 1.2rem;
    padding: 6px 0 0 0;
  }
}
@media (min-width: 601px) and (max-width: 900px) {
  .restaurant-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 901px) and (max-width: 1200px) {
  .restaurant-grid { grid-template-columns: repeat(3, 1fr); }
}
@media (min-width: 1201px) {
  .restaurant-grid { grid-template-columns: repeat(4, 1fr); }
}
body, html {
  overflow-x: hidden;
}
`}</style>
        {/* Bottom nav bar for mobile */}
        <div className="bottom-nav" style={{display:'none'}}>
          <div className="nav-item"><svg width="24" height="24" fill="#fc8019" viewBox="0 0 24 24"><path d="M3 9.5l9-7 9 7V20a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-3a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9.5z"/></svg><div style={{fontSize:'0.8rem'}}>Home</div></div>
          <div className="nav-item"><svg width="24" height="24" fill="#fc8019" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" stroke="#fc8019" strokeWidth="2" fill="none"/><line x1="21" y1="21" x2="16.65" y2="16.65" stroke="#fc8019" strokeWidth="2"/></svg><div style={{fontSize:'0.8rem'}}>Search</div></div>
          <div className="nav-item"><svg width="24" height="24" fill="#fc8019" viewBox="0 0 24 24"><path d="M6 6h15l-1.68 8.39A2 2 0 0 1 17.36 16H8.64a2 2 0 0 1-1.96-1.61L5 6zm0 0H4a2 2 0 0 0-2 2v0a2 2 0 0 0 2 2h2"/></svg><div style={{fontSize:'0.8rem'}}>Cart</div></div>
          <div className="nav-item"><svg width="24" height="24" fill="#fc8019" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M6 20v-2a4 4 0 0 1 4-4h0a4 4 0 0 1 4 4v2"/></svg><div style={{fontSize:'0.8rem'}}>Account</div></div>
        </div>
      </div>
    </div>
  );
}

export default Home;
