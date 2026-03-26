import React, { useState } from 'react';

const Auth = () => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [formData, setFormData] = useState({ usuario: '', password: '' });
  const [message, setMessage] = useState('');

  const manejarCambio = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setMessage('');
  };

  const manejarTeclas = (e) => {
    if (e.key === 'Enter') {
      console.log('Teclado detectado');
    }
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setMessage('');
    
    const endpoint = isLoginMode ? 'http://localhost:3001/api/login' : 'http://localhost:3001/api/register';
    
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        if (isLoginMode) {
          console.log('Sesión iniciada correctamente');
          window.location.href = '/admin';
        } else {
          setMessage('Usuario registrado con éxito. Ahora puedes iniciar sesión.');
          setIsLoginMode(true);
          setFormData({ usuario: '', password: '' });
        }
      } else {
        const data = await res.json();
        setMessage(data.message || (isLoginMode ? 'Correo o contraseña incorrectos' : 'Error al registrar usuario'));
      }
    } catch (err) {
      setMessage('Error de conexión con el servidor');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh', fontFamily: 'Arial, sans-serif' }}>
      <form onSubmit={manejarEnvio} style={{ padding: '30px', border: '1px solid #ccc', borderRadius: '10px', width: '300px', background: '#f9f9f9', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}>
        <h2 style={{ color: '#6A1B32', textAlign: 'center', marginTop: '0' }}>{isLoginMode ? 'Acceso Gaceta' : 'Registro Gaceta'}</h2>
        
        {message && <p style={{ color: message.includes('éxito') ? 'green' : 'red', textAlign: 'center', fontSize: '14px', fontWeight: 'bold' }}>{message}</p>}

        <input 
          type="text" 
          name="usuario"
          placeholder="Usuario" 
          required 
          onInvalid={(e) => e.target.setCustomValidity('El usuario es obligatorio')}
          onInput={(e) => e.target.setCustomValidity('')}
          value={formData.usuario}
          onChange={manejarCambio}
          onKeyDown={manejarTeclas}
          style={{ display: 'block', marginBottom: '15px', width: '100%', padding: '10px', boxSizing: 'border-box', borderRadius: '5px', border: '1px solid #ccc' }}
        />

        <input 
          type="password" 
          name="password"
          placeholder="Contraseña" 
          required 
          onInvalid={(e) => e.target.setCustomValidity('La contraseña es obligatoria')}
          onInput={(e) => e.target.setCustomValidity('')}
          value={formData.password}
          onChange={manejarCambio}
          onKeyDown={manejarTeclas}
          style={{ display: 'block', marginBottom: '20px', width: '100%', padding: '10px', boxSizing: 'border-box', borderRadius: '5px', border: '1px solid #ccc' }}
        />

        <button type="submit" style={{ width: '100%', padding: '10px', background: '#6A1B32', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' }}>
          {isLoginMode ? 'Entrar' : 'Registrarse'}
        </button>

        <button 
          type="button" 
          onClick={() => { setIsLoginMode(!isLoginMode); setMessage(''); setFormData({ usuario: '', password: '' }); }} 
          style={{ marginTop: '15px', background: 'none', border: 'none', color: '#6A1B32', textDecoration: 'underline', cursor: 'pointer', width: '100%' }}
        >
          {isLoginMode ? '¿No tienes cuenta? Regístrate aquí' : '¿Ya tienes cuenta? Inicia sesión aquí'}
        </button>
      </form>
    </div>
  );
};

export default Auth;