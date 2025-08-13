import React, { useState } from 'react';

export default function ReviewForm({ restaurantId, orderId, onSubmitted }) {
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:5000/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ restaurant_id: restaurantId, order_id: orderId, rating, text })
      });
      if (!res.ok) throw new Error('Failed to submit review');
      setSuccess(true);
      setText('');
      setRating(5);
      if (onSubmitted) onSubmitted();
    } catch (err) {
      setError('Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{background:'#fff7f0',padding:20,borderRadius:12,boxShadow:'0 2px 8px #fc801933',margin:'22px 0',maxWidth:420}}>
      <div style={{fontWeight:700,fontSize:'1.1rem',marginBottom:8}}>Leave a Review</div>
      <div style={{marginBottom:10}}>
        <span style={{marginRight:8}}>Rating:</span>
        {[1,2,3,4,5].map(star => (
          <span key={star} style={{cursor:'pointer',fontSize:22,color:star<=rating?'#fc8019':'#bbb'}} onClick={()=>setRating(star)}>&#9733;</span>
        ))}
      </div>
      <textarea
        value={text}
        onChange={e=>setText(e.target.value)}
        placeholder="Write your feedback..."
        required
        rows={3}
        style={{width:'100%',padding:8,borderRadius:8,border:'1px solid #fc8019',marginBottom:10,fontSize:'1rem'}}
      />
      <button type="submit" disabled={loading} style={{background:'#fc8019',color:'#fff',border:'none',borderRadius:8,padding:'8px 18px',fontWeight:700,cursor:'pointer',fontSize:'1rem'}}>
        {loading ? 'Submitting...' : 'Submit Review'}
      </button>
      {error && <div style={{color:'#d32f2f',marginTop:8}}>{error}</div>}
      {success && <div style={{color:'#48c479',marginTop:8}}>Review submitted!</div>}
    </form>
  );
}
