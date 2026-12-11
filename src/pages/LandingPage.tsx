import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { NoticiaCard } from '../components/NoticiaCard';
import { CATEGORIAS, getNoticias } from '../services/noticiasService';
import type { CategoriaNoticia, Noticia } from '../interfaces';

export function LandingPage() {
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [categoriaActiva, setCategoriaActiva] = useState<'Todas' | CategoriaNoticia>('Todas');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cargarNoticias = async () => {
      try {
        const data = await getNoticias();
        setNoticias(data);
      } catch {
        setError('No se pudieron cargar las noticias desde la API.');
      } finally {
        setLoading(false);
      }
    };

    cargarNoticias();
  }, []);

  const noticiasFiltradas =
    categoriaActiva === 'Todas'
      ? noticias.slice(0, 6)
      : noticias.filter((n) => n.categoria === categoriaActiva).slice(0, 6);

  return (
    <div className="page-layout">
      <Helmet>
        <html lang="es" />
        <title>Pulso Informativo | Sistema Digital de Noticias y Publicación Editorial</title>
        <meta
          name="description"
          content="Pulso Informativo es un portal de noticias dedicado a la publicación, edición y categorización de información actualizada en tecnología, economía, sociedad, cultura y deportes."
        />
        <meta name="robots" content="index, follow" />
        <meta property="og:title" content="Pulso Informativo | Sistema Digital de Noticias" />
        <meta
          property="og:description"
          content="Accede a noticias categorizadas y a la plataforma editorial de gestión de contenidos."
        />
        <meta property="og:type" content="website" />
      </Helmet>

      <Navbar />

      <main className="main-content">
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-content">
              <span className="hero-kicker">Edición Digital 2026</span>
              <h1>Información verificada, publicación ágil y cobertura por categorías</h1>
              <p className="hero-text">
                Pulso Informativo centraliza la redacción, edición y distribución de noticias en una
                plataforma moderna con control de acceso por roles.
              </p>
              <div className="hero-actions">
                <a href="#ultimas-noticias" className="btn btn-primary btn-lg">
                  Leer últimas noticias
                </a>
                <Link to="/login" className="btn btn-ghost-light btn-lg">
                  Ingresar a la redacción
                </Link>
              </div>
            </div>

            <div className="hero-media">
              <img
                src="https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=900&q=80"
                alt="Mesa de redacción digital con periódicos y dispositivo electrónico"
              />
            </div>
          </div>
        </section>

        <section id="nosotros" className="section container" aria-labelledby="titulo-nosotros">
          <div className="section-header">
            <span className="section-eyebrow">Sección 1 · Nuestra Redacción</span>
            <h2 id="titulo-nosotros">Compromiso editorial y rigor informativo</h2>
            <p>
              Nuestro flujo de trabajo garantiza transparencia en cada artículo publicado antes de
              llegar a la audiencia.
            </p>
          </div>

          <div className="info-grid">
            <article className="info-card">
              <h3>Publicación centralizada</h3>
              <p>
                Los editores autorizados publican, corrigen y actualizan titulares desde un panel
                administrativo protegido mediante JWT.
              </p>
            </article>
            <article className="info-card">
              <h3>Clasificación temática clara</h3>
              <p>
                Cada artículo se organiza por categoría editorial para facilitar el seguimiento de
                temas clave en segundos.
              </p>
            </article>
            <article className="info-card">
              <h3>Acceso diferenciado por rol</h3>
              <p>
                Los administradores gestionan el ciclo completo de noticias, mientras los lectores
                invitados disponen de una vista limpia de consulta.
              </p>
            </article>
          </div>
        </section>

        <section id="categorias" className="section section-alt" aria-labelledby="titulo-categorias">
          <div className="container">
            <div className="section-header">
              <span className="section-eyebrow">Sección 2 · Cobertura Temática</span>
              <h2 id="titulo-categorias">Áreas editoriales que cubrimos</h2>
              <p>
                Filtra las publicaciones por sección para explorar el enfoque informativo de cada
                mesa de trabajo.
              </p>
            </div>

            <div className="categories-grid">
              {CATEGORIAS.map((cat) => (
                <div key={cat} className="category-tile">
                  <h3>{cat}</h3>
                  <p>
                    Artículos verificados, seguimiento diario y actualizaciones en el área de{' '}
                    {cat.toLowerCase()}.
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="ultimas-noticias"
          className="section container"
          aria-labelledby="titulo-ultimas"
        >
          <div className="section-header">
            <span className="section-eyebrow">Sección 3 · Edición en Vivo</span>
            <h2 id="titulo-ultimas">Últimas noticias publicadas</h2>
            <p>
              Noticias obtenidas dinámicamente desde la API REST y organizadas por categoría.
            </p>
          </div>

          <div className="filter-bar" role="group" aria-label="Filtrar noticias por categoría">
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

          {loading && <p className="status-text">Cargando noticias recientes...</p>}
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {!loading && !error && (
            <>
              {noticiasFiltradas.length === 0 ? (
                <p className="status-text">
                  No hay noticias publicadas en la categoría seleccionada.
                </p>
              ) : (
                <div className="news-grid">
                  {noticiasFiltradas.map((noticia) => (
                    <NoticiaCard key={noticia.id} noticia={noticia} />
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}