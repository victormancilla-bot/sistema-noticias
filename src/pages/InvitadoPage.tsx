import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { NoticiaCard } from '../components/NoticiaCard';
import { useAuth } from '../context/AuthContext';
import { CATEGORIAS, getNoticias } from '../services/noticiasService';
import type { CategoriaNoticia, Noticia } from '../interfaces';

export function InvitadoPage() {
  const { user } = useAuth();
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState<'Todas' | CategoriaNoticia>('Todas');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        const data = await getNoticias();
        setNoticias(data);
      } catch {
        setError('No se pudo cargar el listado de noticias.');
      } finally {
        setLoading(false);
      }
    };

    cargar();
  }, []);

  const noticiasFiltradas = noticias.filter((noticia) => {
    const coincideCategoria =
      categoriaActiva === 'Todas' || noticia.categoria === categoriaActiva;
    const texto = busqueda.toLowerCase();
    const coincideTexto =
      noticia.titulo.toLowerCase().includes(texto) ||
      noticia.contenido.toLowerCase().includes(texto);
    return coincideCategoria && coincideTexto;
  });

  return (
    <div className="page-layout">
      <Helmet>
        <title>Visualización de Noticias | Pulso Informativo</title>
        <meta
          name="description"
          content="Panel de lectura de noticias para usuarios con rol invitado."
        />
        <meta property="og:title" content="Visualización de Noticias | Pulso Informativo" />
        <meta property="og:type" content="website" />
      </Helmet>

      <Navbar />

      <main className="main-content container panel-layout">
        <div className="panel-header">
          <div>
            <span className="role-badge role-guest">Rol: Invitado (Solo lectura)</span>
            <h1>Archivo de Noticias</h1>
            <p className="panel-subtitle">
              Conectado como <strong>{user?.firstName} {user?.lastName}</strong> ({user?.username}).
            </p>
          </div>
          <div className="metric-box">
            <span className="metric-value">{noticiasFiltradas.length}</span>
            <span className="metric-label">Noticias visibles</span>
          </div>
        </div>

        <div className="alert alert-info" role="status">
          Tu cuenta tiene permisos de <strong>solo visualización</strong>. Las opciones de
          publicación, edición y eliminación están restringidas al rol Administrador.
        </div>

        <div className="guest-controls">
          <div className="toolbar-field">
            <label htmlFor="guest-search" className="sr-only">
              Buscar noticias
            </label>
            <input
              id="guest-search"
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por titular o contenido..."
            />
          </div>

          <div className="filter-bar" role="group" aria-label="Categorías de noticias">
            <button
              type="button"
              className={`filter-pill ${categoriaActiva === 'Todas' ? 'active' : ''}`}
              onClick={() => setCategoriaActiva('Todas')}
            >
              Todas
            </button>
            {CATEGORIAS.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${categoriaActiva === cat ? 'active' : ''}`}
                onClick={() => setCategoriaActiva(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading && <p className="status-text">Cargando noticias...</p>}
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="news-grid">
            {noticiasFiltradas.map((noticia) => (
              <NoticiaCard key={noticia.id} noticia={noticia} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}