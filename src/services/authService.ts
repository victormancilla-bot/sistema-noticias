import api from './api';
import type {
  LoginApiResponse,
  MeApiResponse,
  RolUsuario,
  Usuario,
} from '../interfaces';

const mapearRol = (apiRole?: string): RolUsuario => {
  return apiRole?.toLowerCase() === 'admin' ? 'admin' : 'invitado';
};

export const loginRequest = async (
  username: string,
  password: string
): Promise<{ token: string; user: Usuario }> => {
  const { data: loginData } = await api.post<LoginApiResponse>('/auth/login', {
    username,
    password,
    expiresInMins: 60,
  });

  const token = loginData.accessToken;

  const { data: meData } = await api.get<MeApiResponse>('/auth/me', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const user: Usuario = {
    id: meData.id,
    username: meData.username,
    firstName: meData.firstName,
    lastName: meData.lastName,
    email: meData.email,
    image: meData.image,
    rol: mapearRol(meData.role),
  };

  return { token, user };
};

export const verifySessionRequest = async (): Promise<Usuario> => {
  const { data: meData } = await api.get<MeApiResponse>('/auth/me');

  return {
    id: meData.id,
    username: meData.username,
    firstName: meData.firstName,
    lastName: meData.lastName,
    email: meData.email,
    image: meData.image,
    rol: mapearRol(meData.role),
  };
};