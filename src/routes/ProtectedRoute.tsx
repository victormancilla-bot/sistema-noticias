import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { RolUsuario } from '../interfaces';

interface ProtectedRouteProps {
  allowedRoles: RolUsuario[];
  children: ReactNode;
}

export function ProtectedRoute({
  allowedRoles,
  children,
}: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="estado-pantalla" role="status">
        <p>Verificando credenciales...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.rol)) {
    const destino = user.rol === 'admin' ? '/admin' : '/invitado';
    return <Navigate to={destino} replace />;
  }

  return <>{children}</>;
}