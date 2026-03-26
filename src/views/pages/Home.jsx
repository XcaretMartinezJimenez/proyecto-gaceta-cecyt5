import React, { useState, useEffect } from 'react';

const Home = () => {
  const API_URL = 'https://proyecto-gaceta-cecyt5.onrender.com/api';

  const [noticias, setNoticias] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [anchoVentana, setAnchoVentana] = useState(window.innerWidth);
  
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [nombreUsuario, setNombreUsuario] = useState(''); 
  const [modoRegistro, setModoRegistro] = useState(false);
  const [credenciales, setCredenciales] = useState({ nombre: '', correo: '', password: '' });
  const [mensajeAuth, setMensajeAuth] = useState('');

  const [nuevaNoticia, setNuevaNoticia] = useState({ titulo: '', contenido: '', imagen: '' });

  const cargarNoticias = async () => {
    try {
      const res = await fetch(`${API_URL}/noticias`);
      const data = await res.json();
      setNoticias(data);
    } catch (error) {
      console.error("Error cargando noticias", error);
    }
  };

  useEffect(() => {
    cargarNoticias();
    const interval = setInterval(cargarNoticias, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const manejarResize = () => setAnchoVentana(window.innerWidth);
    window.addEventListener('resize', manejarResize);
    return () => window.removeEventListener('resize', manejarResize);
  }, []);

  const manejarTeclas = (e) => {
    if (e.key === 'Escape') setBusqueda('');
  };

  const manejarErrorImagen = (e) => {
    e.target.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mN8Vw8AAmEBb87E6jIAAAAASUVORK5CYII=';
    e.target.style.backgroundColor = '#cccccc';
  };

  const manejarCambioArchivo = (e) => {
    const archivo = e.target.files[0];
    if (archivo) {
      const lector = new FileReader();
      lector.onloadend = () => {
        setNuevaNoticia({ ...nuevaNoticia, imagen: lector.result });
      };
      lector.readAsDataURL(archivo);
    }
  };

  const manejarAuth = async (e) => {
    e.preventDefault();
    setMensajeAuth('');
    const endpoint = modoRegistro ? `${API_URL}/register` : `${API_URL}/login`;
    
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credenciales)
      });
      
      const data = await res.json();

      if (res.ok) {
        if (modoRegistro) {
          setMensajeAuth('Usuario registrado con éxito. Ahora inicia sesión.');
          setModoRegistro(false);
          setCredenciales({ nombre: '', correo: '', password: '' });
        } else {
          setIsLoggedIn(true);
          setNombreUsuario(data.nombre);
        }
      } else {
        setMensajeAuth(modoRegistro ? 'Error al registrar' : 'Correo o contraseña incorrectos');
      }
    } catch (err) {
      setMensajeAuth('Error de conexión con el servidor');
    }
  };

  const publicarNoticia = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${API_URL}/noticias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...nuevaNoticia, autor: nombreUsuario })
      });
      setNuevaNoticia({ titulo: '', contenido: '', imagen: '' });
      e.target.reset(); 
      cargarNoticias();
    } catch (error) {
      console.error("Error al publicar", error);
    }
  };

  const editarNoticia = async (noticia) => {
    if (window.confirm("¿Estás seguro de que quieres editar esta noticia?")) {
      const nuevoTitulo = prompt("Editar título:", noticia.titulo);
      const nuevoContenido = prompt("Editar contenido:", noticia.contenido);
      if (nuevoTitulo && nuevoContenido) {
        try {
          await fetch(`${API_URL}/noticias/${noticia.id || noticia._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...noticia, titulo: nuevoTitulo, contenido: nuevoContenido })
          });
          cargarNoticias();
        } catch (error) { console.error(error); }
      }
    }
  };

  const eliminarNoticia = async (id) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar esta noticia?")) {
      try {
        await fetch(`${API_URL}/noticias/${id}`, { method: 'DELETE' });
        cargarNoticias();
      } catch (error) { console.error(error); }
    }
  };

  const noticiasFiltradas = noticias.filter(n =>
    n.titulo?.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div style={{ padding: anchoVentana < 768 ? '10px' : '20px', maxWidth: '1000px', margin: '0 auto', marginTop: '130px', fontFamily: 'Arial, sans-serif' }}>
      
      {!isLoggedIn ? (
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '40px' }}>
          <form onSubmit={manejarAuth} style={{ padding: '30px', border: '1px solid #ccc', borderRadius: '10px', width: '300px', background: '#f9f9f9', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}>
            <h2 style={{ color: '#6A1B32', textAlign: 'center', marginTop: '0' }}>{modoRegistro ? 'REGISTRO' : 'INICIAR SESIÓN'}</h2>
            {mensajeAuth && <p style={{ color: mensajeAuth.includes('éxito') ? 'green' : 'red', textAlign: 'center', fontWeight: 'bold' }}>{mensajeAuth}</p>}
            
            {modoRegistro && (
              <input type="text" placeholder="Nombre Completo" required value={credenciales.nombre} onChange={(e) => setCredenciales({...credenciales, nombre: e.target.value})} style={{ display: 'block', marginBottom: '15px', width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} />
            )}
            
            <input type="email" placeholder="Correo" required value={credenciales.correo} onChange={(e) => setCredenciales({...credenciales, correo: e.target.value})} style={{ display: 'block', marginBottom: '15px', width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} />
            <input type="password" placeholder="Contraseña" required value={credenciales.password} onChange={(e) => setCredenciales({...credenciales, password: e.target.value})} style={{ display: 'block', marginBottom: '20px', width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} />
            
            <button type="submit" style={{ width: '100%', padding: '10px', background: '#6A1B32', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', fontSize: '16px' }}>{modoRegistro ? 'Registrarme' : 'Entrar'}</button>
            <button type="button" onClick={() => { setModoRegistro(!modoRegistro); setMensajeAuth(''); }} style={{ marginTop: '15px', background: 'none', border: 'none', color: '#6A1B32', textDecoration: 'underline', cursor: 'pointer', width: '100%' }}>{modoRegistro ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate aquí'}</button>
          </form>
        </div>
      ) : (
        <div style={{ background: '#e0f7fa', padding: '15px', borderRadius: '10px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ margin: 0, fontWeight: 'bold', color: '#006064' }}>✅ Sesión iniciada como: {nombreUsuario}</p>
          <button onClick={() => {setIsLoggedIn(false); setNombreUsuario('');}} style={{ background: '#d32f2f', color: 'white', padding: '8px 15px', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Cerrar Sesión</button>
        </div>
      )}

      <div style={{ display: 'flex', marginBottom: '30px', gap: '10px' }}>
        <input type="text" placeholder="Buscar" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} onKeyDown={manejarTeclas} style={{ flex: '1', padding: '15px', borderRadius: '8px', border: '2px solid #6A1B32', fontSize: '16px' }} />
        <button style={{ padding: '0 20px', background: '#6A1B32', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '20px' }}>🔍</button>
      </div>

      <section style={{ display: 'grid', gridTemplateColumns: anchoVentana < 768 ? '1fr' : 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        <div style={{ padding: '20px', background: '#f9f9f9', borderRadius: '10px', borderTop: '5px solid #6A1B32', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
          <h3 style={{ color: '#6A1B32', marginTop: 0 }}>Inscripciones</h3>
          <p>Consulta los requisitos y fechas para el proceso de inscripción.</p>
          <a href="/reinscripcion.pdf" target="_blank" style={{ display: 'inline-block', background: '#6A1B32', color: 'white', padding: '10px 15px', borderRadius: '5px', textDecoration: 'none', fontWeight: 'bold' }}>Descargar PDF</a>
        </div>
        <div style={{ padding: '20px', background: '#f9f9f9', borderRadius: '10px', borderTop: '5px solid #6A1B32', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
          <h3 style={{ color: '#6A1B32', marginTop: 0 }}>Tutorías</h3>
          <p>Requisitos y fechas para inscribir tutorías.</p>
          <a href="/tutorias.pdf" target="_blank" style={{ display: 'inline-block', background: '#6A1B32', color: 'white', padding: '10px 15px', borderRadius: '5px', textDecoration: 'none', fontWeight: 'bold' }}>Descargar PDF</a>
        </div>
        <div style={{ padding: '20px', background: '#f9f9f9', borderRadius: '10px', borderTop: '5px solid #6A1B32', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
          <h3 style={{ color: '#6A1B32', marginTop: 0 }}>Portal SAES</h3>
          <p>Acceso directo al Sistema de Administración Escolar.</p>
          <a href="https://www.saes.cecyt5.ipn.mx/" target="_blank" style={{ display: 'inline-block', background: '#6A1B32', color: 'white', padding: '10px 15px', borderRadius: '5px', textDecoration: 'none', fontWeight: 'bold' }}>Ir al Sitio</a>
        </div>
      </section>

      {isLoggedIn && (
        <form onSubmit={publicarNoticia} style={{ marginBottom: '40px', background: '#fff', padding: '20px', borderRadius: '10px', border: '2px dashed #6A1B32' }}>
          <h3 style={{ color: '#6A1B32', marginTop: 0 }}>Publicar Noticia</h3>
          <input type="text" placeholder="Título" required value={nuevaNoticia.titulo} onChange={(e) => setNuevaNoticia({...nuevaNoticia, titulo: e.target.value})} style={{ display: 'block', marginBottom: '10px', width: '100%', padding: '8px', boxSizing: 'border-box' }} />
          <input type="file" accept="image/*" required onChange={manejarCambioArchivo} style={{ display: 'block', marginBottom: '10px', width: '100%', padding: '8px', boxSizing: 'border-box' }} />
          <textarea placeholder="Contenido" required value={nuevaNoticia.contenido} onChange={(e) => setNuevaNoticia({...nuevaNoticia, contenido: e.target.value})} style={{ display: 'block', marginBottom: '10px', width: '100%', padding: '8px', boxSizing: 'border-box', minHeight: '80px' }} />
          <button type="submit" style={{ background: '#6A1B32', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '5px', fontWeight: 'bold' }}>Publicar</button>
        </form>
      )}

      <h2 style={{ color: '#6A1B32', borderBottom: '2px solid #6A1B32', paddingBottom: '10px', textAlign: 'center' }}>Gaceta Escolar</h2>
      
      <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: anchoVentana < 768 ? '1fr' : 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {noticiasFiltradas.map((n, index) => (
          <div key={index} style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '10px', background: 'white', position: 'relative' }}>
            {n.imagen && <img src={n.imagen} onLoad={(e) => e.target.style.opacity = '1'} onError={manejarErrorImagen} style={{ width: '100%', height: 'auto', maxHeight: '600px', objectFit: 'contain', borderRadius: '5px', marginBottom: '15px', opacity: '0.5', transition: 'opacity 0.5s' }} />}
            <h3>{n.titulo}</h3>
            <p style={{ color: '#555', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{n.contenido}</p>
            {isLoggedIn && n.autor === nombreUsuario && (
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button onClick={() => editarNoticia(n)} style={{ background: '#ffc107', color: '#000', border: 'none', padding: '5px 10px', borderRadius: '3px', cursor: 'pointer', width: '100%', fontWeight: 'bold' }}>Editar</button>
                <button onClick={() => eliminarNoticia(n.id || n._id)} style={{ background: '#ff4d4f', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '3px', cursor: 'pointer', width: '100%' }}>Eliminar</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;