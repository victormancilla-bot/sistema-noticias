import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export function NotFoundPage() {
  return (
    <div className="page-layout">
      <Helmet>
        <title>Página no encontrada (404) | Pulso Informativo</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <Navbar />

      <main className="main-content not-found-section">
        <div className="not-found-box">
          <span className="not-found-code">404</span>
          <h1>Página no encontrada</h1>
          <p>
            La dirección que buscas no existe o fue movida dentro de la plataforma.
          </p>
          <Link to="/" className="btn btn-primary">
            Volver a la portada
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}