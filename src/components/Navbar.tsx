import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link
          to="/"
          className="brand"
          onClick={() => setMenuOpen(false)}
          aria-label="Inicio Pulso Informativo"
        >
          <span className="brand-mark" aria-hidden="true">
            PI
          </span>
          <span className="brand-name">Pulso Informativo</span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-controls="nav-principal"
          aria-label="Abrir o cerrar menú de navegación"
        >
          {menuOpen ? 'Cerrar' : 'Menú'}
        </button>

        <nav
          id="nav-principal"
          className={`nav-links ${menuOpen ? 'nav-open' : ''}`}
          aria-label="Navegación principal"
        >
          <Link to="/" className="nav-item" onClick={() => setMenuOpen(false)}>
            Inicio
          </Link>
          <a
            href="/#nosotros"
            className="nav-item"
            onClick={() => setMenuOpen(false)}
          >
            Redacción
          </a>
          <a
            href="/#ultimas-noticias"
            className="nav-item"
            onClick={() => setMenuOpen(false)}
          >
            Noticias
          </a>

          {user ? (
            <>
              <Link
                to={user.rol === 'admin' ? '/admin' : '/invitado'}
                className="nav-item nav-item-accent"
                onClick={() => setMenuOpen(false)}
              >
                {user.rol === 'admin' ? 'Panel Admin' : 'Vista Invitado'}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-outline"
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="btn btn-primary"
              onClick={() => setMenuOpen(false)}
            >
              Iniciar sesión
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}