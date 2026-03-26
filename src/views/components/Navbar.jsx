import React from 'react';

const Navbar = () => {
  return (
    <nav style={{ 
      backgroundColor: '#6A1B32', 
      color: 'white', 
      width: '100%',
      padding: '20px 0',
      display: 'flex', 
      justifyContent: 'center',
      position: 'fixed',
      top: 0,
      left: 0,
      zIndex: 1000,
      boxShadow: '0 2px 10px rgba(0,0,0,0.3)'
    }}>
      <div style={{ width: '90%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 'bold', letterSpacing: '1px' }}>
          GACETA ESCOLAR - CECyT 5
        </h1>
      </div>
    </nav>
  );
};

export default Navbar;