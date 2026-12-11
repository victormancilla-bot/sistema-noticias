import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <p className="footer-brand">Pulso Informativo</p>
          <p className="footer-desc">
            Plataforma digital orientada a la publicación, edición y categorización de noticias
            verificadas en tiempo real.
          </p>
        </div>

        <nav className="footer-nav" aria-label="Enlaces institucionales">
          <Link to="/">Portada</Link>
          <a href="/#nosotros">Sobre nosotros</a>
          <a href="/#categorias">Categorías</a>
          <a href="/#ultimas-noticias">Últimas noticias</a>
          <Link to="/login">Acceso editorial</Link>
        </nav>

        <p className="footer-copy">
          © {new Date().getFullYear()} Pulso Informativo. Proyecto SIS-215 Tecnologías Web II.
        </p>
      </div>
    </footer>
  );
}