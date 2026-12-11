import { useState } from 'react';
import type { FormEvent } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to={user.rol === 'admin' ? '/admin' : '/invitado'} replace />;
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldError(null);
    setServerError(null);

    if (!username.trim() || !password.trim()) {
      setFieldError('Todos los campos son obligatorios.');
      return;
    }

    if (username.trim().length < 3 || password.length < 4) {
      setFieldError('El usuario debe tener mínimo 3 caracteres y la contraseña mínimo 4.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedUser = await login(username.trim(), password);
      navigate(loggedUser.rol === 'admin' ? '/admin' : '/invitado', {
        replace: true,
      });
    } catch (err) {
      if (err instanceof Error) {
        setServerError(err.message);
      } else {
        setServerError('Ocurrió un error al iniciar sesión.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-layout">
      <Helmet>
        <title>Iniciar Sesión | Pulso Informativo</title>
        <meta
          name="description"
          content="Acceso autenticado mediante JWT al panel de publicación o vista de consulta de Pulso Informativo."
        />
        <meta property="og:title" content="Iniciar Sesión | Pulso Informativo" />
        <meta property="og:description" content="Portal de autenticación editorial." />
        <meta property="og:type" content="website" />
      </Helmet>

      <Navbar />

      <main className="main-content auth-section">
        <section className="auth-card" aria-labelledby="login-title">
          <h1 id="login-title">Acceso a la plataforma</h1>
          <p className="auth-subtitle">
            Inicia sesión con tu cuenta para acceder según tu rol asignado.
          </p>

          {(fieldError || serverError) && (
            <div className="alert alert-error" role="alert">
              {fieldError || serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="login-username">Usuario *</label>
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ingresa tu nombre de usuario"
                autoComplete="username"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Contraseña *</label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa tu contraseña"
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={submitting}
            >
              {submitting ? 'Autenticando...' : 'Ingresar'}
            </button>
          </form>

          <div className="demo-credentials">
            <p className="demo-title">Cuentas de prueba (API JWT):</p>
            <ul>
              <li>
                <strong>Administrador:</strong> <code>emilys</code> / <code>emilyspass</code>
              </li>
              <li>
                <strong>Invitado:</strong> <code>oliviaw</code> / <code>oliviawpass</code>
              </li>
            </ul>
          </div>

          <p className="auth-footer-link">
            <Link to="/">Volver a la portada de noticias</Link>
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}