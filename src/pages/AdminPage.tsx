import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { NoticiaForm } from '../components/NoticiaForm';
import { useAuth } from '../context/AuthContext';
import {
  CATEGORIAS,
  createNoticia,
  deleteNoticia,
  getNoticias,
  updateNoticia,
} from '../services/noticiasService';
import type { CategoriaNoticia, Noticia, NoticiaFormData } from '../interfaces';

export function AdminPage() {
  const { user } = useAuth();
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [editingNoticia, setEditingNoticia] = useState<Noticia | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState<'Todas' | CategoriaNoticia>('Todas');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tipo: 'success' | 'error';
    mensaje: string;
  } | null>(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        const data = await getNoticias();
        setNoticias(data);
      } catch {
        setFeedback({
          tipo: 'error',
          mensaje: 'Error al obtener la lista de noticias desde la API.',
        });
      } finally {
        setLoading(false);
      }
    };

    cargar();
  }, []);

  const handleSaveNoticia = async (formData: NoticiaFormData) => {
    setSubmitting(true);
    setFeedback(null);
    try {
      if (editingNoticia) {
        const actualizada = await updateNoticia(editingNoticia.id, formData);
        setNoticias((prev) =>
          prev.map((item) => (item.id === actualizada.id ? actualizada : item))
        );
        setEditingNoticia(null);
        setFeedback({
          tipo: 'success',
          mensaje: 'La noticia fue actualizada correctamente (PUT).',
        });
      } else {
        const creada = await createNoticia(formData, user?.id ?? 1);
        setNoticias((prev) => [creada, ...prev]);
        setFeedback({
          tipo: 'success',
          mensaje: 'La noticia fue publicada correctamente (POST).',
        });
      }
    } catch {
      setFeedback({
        tipo: 'error',
        mensaje: 'Ocurrió un error al comunicarse con la API.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (noticia: Noticia) => {
    const confirmado = window.confirm(
      `¿Deseas eliminar la noticia "${noticia.titulo}"?`
    );
    if (!confirmado) return;

    setFeedback(null);
    try {
      await deleteNoticia(noticia.id);
      setNoticias((prev) => prev.filter((item) => item.id !== noticia.id));
      if (editingNoticia?.id === noticia.id) {
        setEditingNoticia(null);
      }
      setFeedback({
        tipo: 'success',
        mensaje: 'La noticia fue eliminada correctamente (DELETE).',
      });
    } catch {
      setFeedback({
        tipo: 'error',
        mensaje: 'No se pudo eliminar la noticia.',
      });
    }
  };

  const handleSelectEdit = (noticia: Noticia) => {
    setEditingNoticia(noticia);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const noticiasFiltradas = noticias.filter((noticia) => {
    const coincideCategoria =
      filtroCategoria === 'Todas' || noticia.categoria === filtroCategoria;
    const texto = busqueda.toLowerCase();
    const coincideTexto =
      noticia.titulo.toLowerCase().includes(texto) ||
      noticia.contenido.toLowerCase().includes(texto) ||
      noticia.autorEmail.toLowerCase().includes(texto);
    return coincideCategoria && coincideTexto;
  });

  return (
    <div className="page-layout">
      <Helmet>
        <title>Panel de Administración | Pulso Informativo</title>
        <meta
          name="description"
          content="Panel administrativo para publicar, editar, categorizar y eliminar noticias."
        />
        <meta property="og:title" content="Panel de Administración | Pulso Informativo" />
        <meta property="og:type" content="website" />
      </Helmet>

      <Navbar />

      <main className="main-content container panel-layout">
        <div className="panel-header">
          <div>
            <span className="role-badge role-admin">Rol: Administrador</span>
            <h1>Gestión de Noticias</h1>
            <p className="panel-subtitle">
              Conectado como <strong>{user?.firstName} {user?.lastName}</strong> ({user?.username}).
              Permisos completos: crear, editar y eliminar publicaciones.
            </p>
          </div>
          <div className="metric-box">
            <span className="metric-value">{noticias.length}</span>
            <span className="metric-label">Noticias registradas</span>
          </div>
        </div>

        {feedback && (
          <div
            className={`alert ${
              feedback.tipo === 'success' ? 'alert-success' : 'alert-error'
            }`}
            role="alert"
          >
            {feedback.mensaje}
          </div>
        )}

        <NoticiaForm
          editingNoticia={editingNoticia}
          onSubmit={handleSaveNoticia}
          onCancelEdit={() => setEditingNoticia(null)}
          submitting={submitting}
        />

        <section className="panel-card" aria-labelledby="tabla-noticias-titulo">
          <div className="panel-card-header">
            <h2 id="tabla-noticias-titulo">
              Noticias publicadas ({noticiasFiltradas.length})
            </h2>

            <div className="toolbar">
              <div className="toolbar-field">
                <label htmlFor="admin-buscar" className="sr-only">
                  Buscar noticias
                </label>
                <input
                  id="admin-buscar"
                  type="search"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar por titular o redactor..."
                />
              </div>

              <div className="toolbar-field">
                <label htmlFor="admin-categoria" className="sr-only">
                  Filtrar por categoría
                </label>
                <select
                  id="admin-categoria"
                  value={filtroCategoria}
                  onChange={(e) =>
                    setFiltroCategoria(e.target.value as 'Todas' | CategoriaNoticia)
                  }
                >
                  <option value="Todas">Todas las categorías</option>
                  {CATEGORIAS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <p className="status-text">Cargando registros desde la API...</p>
          ) : noticiasFiltradas.length === 0 ? (
            <p className="status-text">No se encontraron noticias con esos criterios.</p>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Titular</th>
                    <th>Categoría</th>
                    <th>Redactor</th>
                    <th>Fecha</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {noticiasFiltradas.map((noticia) => (
                    <tr key={noticia.id}>
                      <td>{noticia.id}</td>
                      <td>
                        <div className="table-title">{noticia.titulo}</div>
                        <div className="table-snippet">
                          {noticia.contenido.slice(0, 85)}...
                        </div>
                      </td>
                      <td>
                        <span className="category-chip">{noticia.categoria}</span>
                      </td>
                      <td>{noticia.autorEmail}</td>
                      <td className="nowrap">{noticia.fechaPublicacion}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleSelectEdit(noticia)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(noticia)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}