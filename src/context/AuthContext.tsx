import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import axios from 'axios';
import { loginRequest, verifySessionRequest } from '../services/authService';
import type { Usuario } from '../interfaces';

interface AuthContextType {
  user: Usuario | null;
  token: string | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<Usuario>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('jwt_token')
  );
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const validarSesion = async () => {
      const savedToken = localStorage.getItem('jwt_token');
      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const verifiedUser = await verifySessionRequest();
        setUser(verifiedUser);
        setToken(savedToken);
      } catch {
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('jwt_user');
        setUser(null);
        setToken(null);
      } finally {
        setLoading(false);
      }
    };

    validarSesion();
  }, []);

  const login = async (username: string, password: string): Promise<Usuario> => {
    try {
      const { token: newToken, user: loggedUser } = await loginRequest(
        username,
        password
      );
      localStorage.setItem('jwt_token', newToken);
      localStorage.setItem('jwt_user', JSON.stringify(loggedUser));
      setToken(newToken);
      setUser(loggedUser);
      return loggedUser;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 400 || error.response?.status === 401) {
          throw new Error('Usuario o contraseña incorrectos.');
        }
      }
      throw new Error('No se pudo conectar con el servicio de autenticación.');
    }
  };

  const logout = (): void => {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('jwt_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider');
  }
  return context;
}