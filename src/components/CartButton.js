import React from 'react';

function CartButton({ onClick, itemCount }) {
  return (
    <button onClick={onClick} style={{
      position: 'fixed',
      bottom: 80,
      right: 24,
      background: '#fc8019',
      color: '#fff',
      border: 'none',
      borderRadius: '50%',
      width: 60,
      height: 60,
      boxShadow: '0 4px 16px #fc801966',
      fontSize: 28,
      fontWeight: 900,
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer'
    }}>
      🛒
      {itemCount > 0 && <span style={{position:'absolute',top:8,right:8,background:'#fff',color:'#fc8019',borderRadius:'50%',fontWeight:700,fontSize:15,padding:'2px 7px',boxShadow:'0 2px 8px #0001'}}>{itemCount}</span>}
    </button>
  );
}

export default CartButton;
