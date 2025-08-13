import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './ProductGrid.css';

function ProductGrid() {
  const [restaurants, setRestaurants] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('http://localhost:5000/api/restaurants')
      .then(res => res.json())
      .then(data => {
        if (!Array.isArray(data)) setRestaurants([]);
        else setRestaurants(data);
      });
  }, []);

  return (
    <div className="product-grid">
      {restaurants.map((rest) => (
        <div
          key={rest.id}
          className="product-card restaurant-card"
          onClick={() => navigate(`/restaurant/${rest.id}`)}
          style={{cursor:'pointer'}}
        >
          <div className="product-img">
            <img src={rest.logo} alt={rest.name} style={{width: '80px', height: '80px', borderRadius: '16px', objectFit: 'cover'}} />
          </div>
          <div className="product-info">
            <h3 style={{marginBottom: 4}}>{rest.name}</h3>
            <div style={{fontSize: '0.97rem', color: '#757575', marginBottom: 4}}>{rest.cuisine.join(', ')}</div>
            <div style={{display:'flex', alignItems:'center', gap:8, marginBottom: 4}}>
              <span style={{background:'#48c479',color:'#fff',borderRadius:6,padding:'2px 8px',fontWeight:600,fontSize:'0.9rem'}}>&#9733; {rest.rating}</span>
              <span style={{color:'#555',fontSize:'0.92rem'}}>{rest.deliveryTime} mins</span>
            </div>
            <div style={{color:'#ff7043',fontWeight:600,fontSize:'0.93rem'}}>{rest.offers.join(' | ')}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ProductGrid;
