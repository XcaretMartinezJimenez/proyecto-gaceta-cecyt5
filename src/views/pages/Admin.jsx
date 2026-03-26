import React, { useState, useEffect } from 'react';

const Admin = () => {
  const [noticias, setNoticias] = useState([]);
  const [form, setForm] = useState({ titulo: '', contenido: '' });
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });
  const [editandoId, setEditandoId] = useState(null);

  const cargarNoticias = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/noticias');
      const data = await res.json();
      setNoticias(data);
    } catch (err) {
      console.error("Error al conectar con el servidor");
    }
  };

  useEffect(() => { cargarNoticias(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (form.titulo.length < 5) {
      setMensaje({ texto: 'El título debe tener al menos 5 caracteres', tipo: 'error' });
      return;
    }

    try {
      let url = 'http://localhost:3001/api/noticias';
      let method = 'POST';

      if (editandoId !== null) {
        url = `http://localhost:3001/api/noticias/${editandoId}`;
        method = 'PUT';
      }

      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });

      if (res.ok) {
        const msgExito = editandoId !== null ? '¡Noticia actualizada!' : '¡Noticia publicada exitosamente!';
        setMensaje({ texto: msgExito, tipo: 'exito' });
        setForm({ titulo: '', contenido: '' });
        setEditandoId(null);
        cargarNoticias();
      } else {
        setMensaje({ texto: 'Hubo un error', tipo: 'error' });
      }
    } catch (err) {
      setMensaje({ texto: 'Error de conexión con el servidor', tipo: 'error' });
    }

    setTimeout(() => setMensaje({ texto: '', tipo: '' }), 3000);
  };

  const prepararEdicion = (noticia, id) => {
    setForm({ titulo: noticia.titulo, contenido: noticia.contenido });
    setEditandoId(id);
    window.scrollTo(0, 0); // Sube la página al formulario
  };

  const cancelarEdicion = () => {
    setForm({ titulo: '', contenido: '' });
    setEditandoId(null);
  };

  const eliminarNoticia = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar esta noticia?')) {
      await fetch(`http://localhost:3001/api/noticias/${id}`, { method: 'DELETE' });
      setMensaje({ texto: 'Noticia eliminada', tipo: 'exito' });
      cargarNoticias();
      setTimeout(() => setMensaje({ texto: '', tipo: '' }), 3000);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '40px auto', background: '#fdfdfd', borderRadius: '15px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
      <h2 style={{ color: '#6A1B32', textAlign: 'center' }}>
        {editandoId !== null ? 'Editar Noticia' : 'Panel de Administración'}
      </h2>
      
      {mensaje.texto && (
        <div style={{ 
          padding: '10px', 
          borderRadius: '5px', 
          marginBottom: '15px', 
          textAlign: 'center',
          backgroundColor: mensaje.tipo === 'exito' ? '#e8f5e9' : '#ffebee',
          color: mensaje.tipo === 'exito' ? '#2e7d32' : '#c62828',
          border: `1px solid ${mensaje.tipo === 'exito' ? '#2e7d32' : '#c62828'}`
        }}>
          {mensaje.texto}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div>
          <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Título:</label>
          <input 
            type="text" 
            value={form.titulo}
            style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc', boxSizing: 'border-box' }}
            onChange={(e) => setForm({...form, titulo: e.target.value})}
            required 
          />
        </div>

        <div>
          <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Contenido:</label>
          <textarea 
            rows="4"
            value={form.contenido}
            style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc', boxSizing: 'border-box', resize: 'vertical' }}
            onChange={(e) => setForm({...form, contenido: e.target.value})}
            required 
          />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="submit" style={{ 
            flex: 1,
            padding: '12px', 
            backgroundColor: '#6A1B32', 
            color: 'white', 
            border: 'none', 
            borderRadius: '5px', 
            cursor: 'pointer', 
            fontWeight: 'bold'
          }}>
            {editandoId !== null ? 'Actualizar Noticia' : 'Publicar Noticia'}
          </button>
          
          {editandoId !== null && (
            <button type="button" onClick={cancelarEdicion} style={{ 
              padding: '12px', 
              backgroundColor: '#ccc', 
              color: '#333', 
              border: 'none', 
              borderRadius: '5px', 
              cursor: 'pointer', 
              fontWeight: 'bold'
            }}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      <hr style={{ margin: '30px 0', border: '0.5px solid #eee' }} />

      <h3>Noticias Publicadas</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {noticias.map((n, index) => (
          <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: '#fff', border: '1px solid #eee', borderRadius: '5px' }}>
            <span style={{ fontWeight: '500' }}>{n.titulo}</span>
            <div style={{ display: 'flex', gap: '10px' }}>
                <button 
                  onClick={() => prepararEdicion(n, index)}
                  style={{ color: '#6A1B32', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9em', textDecoration: 'underline' }}
                >
                  Editar
                </button>
                <button 
                  onClick={() => eliminarNoticia(index)}
                  style={{ color: '#c62828', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9em', textDecoration: 'underline' }}
                >
                  Eliminar
                </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Admin;