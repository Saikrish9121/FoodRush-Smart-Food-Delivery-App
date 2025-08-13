import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './ProductDetail.css';


function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  React.useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    setLoading(true);
    setError('');
    fetch(`http://localhost:5000/api/dishes/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to load product');
        return res.json();
      })
      .then(data => {
        setProduct(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load product');
        setLoading(false);
      });
  }, [id, navigate]);

  if (loading) return <div style={{padding:40,textAlign:'center'}}>Loading...</div>;
  if (error) return <div style={{padding:40,color:'#fc8019'}}>{error}</div>;
  if (!product) return <div style={{padding:40}}>Product not found.</div>;

  return (
    <div className="product-detail">
      <div className="product-image-large">
        <img src={product.picture || product.img} alt={product.name} style={{width:'120px',height:'120px',borderRadius:'50%',objectFit:'cover'}} />
      </div>
      <h2>{product.name}</h2>
      <p>{product.description || product.desc}</p>
      <div className="quantity-selector">
        <button onClick={() => setQty(qty - 1)} disabled={qty === 1}>-</button>
        <span>{qty}</span>
        <button onClick={() => setQty(qty + 1)}>+</button>
      </div>

      <button className="buy-now" onClick={() => navigate('/checkout', { state: { cartItems: [{ item: product, qty }], cartTotal: product.price * qty, restaurant: { id: product.restaurant_id } } })}>
        Buy Now
      </button>
    </div>
  );
}

export default ProductDetail;
