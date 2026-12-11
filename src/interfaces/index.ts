export type RolUsuario = 'admin' | 'invitado';

export interface Usuario {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  image: string;
  rol: RolUsuario;
}

export interface LoginApiResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
  accessToken: string;
  refreshToken: string;
}

export interface MeApiResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
  role: string;
}

export type CategoriaNoticia =
  | 'Tecnología'
  | 'Economía'
  | 'Sociedad'
  | 'Cultura'
  | 'Deportes'
  | 'Internacional';

export interface Noticia {
  id: number;
  titulo: string;
  contenido: string;
  categoria: CategoriaNoticia;
  autorEmail: string;
  fechaPublicacion: string;
  vistas: number;
  imagenUrl: string;
}

export interface NoticiaFormData {
  titulo: string;
  contenido: string;
  categoria: CategoriaNoticia;
  autorEmail: string;
  imagenUrl: string;
}

export interface DummyPost {
  id: number;
  title: string;
  body: string;
  tags: string[];
  views: number;
  userId: number;
}

export interface DummyPostsResponse {
  posts: DummyPost[];
  total: number;
  skip: number;
  limit: number;
}