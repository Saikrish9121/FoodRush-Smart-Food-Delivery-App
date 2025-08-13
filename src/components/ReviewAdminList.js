import React, { useEffect, useState } from 'react';

export default function ReviewAdminList() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    const token = localStorage.getItem('token');
    fetch('http://localhost:5000/api/reviews', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch reviews');
        return res.json();
      })
      .then(data => {
        setReviews(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to fetch reviews');
        setLoading(false);
      });
  }, []);

  if (loading) return <div style={{padding:'18px 0',color:'#888'}}>Loading all reviews...</div>;
  if (error) return <div style={{padding:'18px 0',color:'#fc8019'}}>{error}</div>;
  if (!reviews.length) return <div style={{padding:'18px 0',color:'#888'}}>No reviews found.</div>;

  return (
    <div style={{margin:'24px 0',background:'#fff7f0',borderRadius:12,padding:'18px 16px',boxShadow:'0 2px 8px #fc801933',maxWidth:700}}>
      <div style={{fontWeight:800,fontSize:'1.12rem',marginBottom:10}}>All Customer Reviews</div>
      {reviews.map((r,i) => (
        <div key={i} style={{borderBottom:'1px solid #eee',padding:'10px 0'}}>
          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:3}}>
            {[1,2,3,4,5].map(star => (
              <span key={star} style={{color:star<=r.rating?'#fc8019':'#bbb',fontSize:18}}>&#9733;</span>
            ))}
            <span style={{color:'#555',fontSize:'0.94rem',marginLeft:8}}>{r.user_name || 'User'}</span>
            <span style={{color:'#888',fontSize:'0.94rem',marginLeft:10}}>{r.restaurant_name || 'Restaurant'}</span>
          </div>
          <div style={{color:'#444',fontSize:'1rem',marginBottom:2}}>{r.text}</div>
          <div style={{color:'#aaa',fontSize:'0.92rem'}}>{r.created_at ? new Date(r.created_at).toLocaleString() : ''}</div>
        </div>
      ))}
    </div>
  );
}
