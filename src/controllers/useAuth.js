import { useState } from 'react';

export const useAuth = () => {
  const [usuario, setUsuario] = useState(null);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const registrar = async (datos) => {
    setError('');
    setExito('');
    try {
      const res = await fetch('http://localhost:3001/api/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
      });
      const data = await res.json();
      if (res.ok) setExito(data.mensaje);
      else setError(data.mensaje);
    } catch (err) {
      setError('Error de conexión con el servidor');
    }
  };

  const login = async (datos) => {
    setError('');
    setExito('');
    try {
      const res = await fetch('http://localhost:3001/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
      });
      const data = await res.json();
      if (res.ok) {
        setUsuario(data.usuario);
        setExito(data.mensaje);
      } else {
        setError(data.mensaje);
      }
    } catch (err) {
      setError('Error de conexión con el servidor');
    }
  };

  const logout = () => {
    setUsuario(null);
    setExito('');
  };

  return { usuario, error, exito, registrar, login, logout };
};