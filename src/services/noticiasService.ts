import api from './api';
import type {
  CategoriaNoticia,
  DummyPost,
  DummyPostsResponse,
  Noticia,
  NoticiaFormData,
} from '../interfaces';

const STORAGE_KEY = 'pulso_noticias_cache';

const CATEGORIAS_DISPONIBLES: CategoriaNoticia[] = [
  'Tecnología',
  'Economía',
  'Sociedad',
  'Cultura',
  'Deportes',
  'Internacional',
];

const IMAGENES_POR_CATEGORIA: Record<CategoriaNoticia, string> = {
  Tecnología:
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
  Economía:
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80',
  Sociedad:
    'https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=800&q=80',
  Cultura:
    'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=800&q=80',
  Deportes:
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80',
  Internacional:
    'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=800&q=80',
};

const inferirCategoria = (tags: string[], id: number): CategoriaNoticia => {
  const joined = tags.join(' ').toLowerCase();
  if (joined.includes('tech') || joined.includes('science')) return 'Tecnología';
  if (joined.includes('economy') || joined.includes('money')) return 'Economía';
  if (joined.includes('history') || joined.includes('classic')) return 'Cultura';
  if (joined.includes('sport') || joined.includes('game')) return 'Deportes';
  if (joined.includes('english') || joined.includes('french')) return 'Internacional';
  return CATEGORIAS_DISPONIBLES[id % CATEGORIAS_DISPONIBLES.length];
};

const adaptarPostANoticia = (post: DummyPost): Noticia => {
  const categoria = inferirCategoria(post.tags ?? [], post.id);
  const fechaBase = new Date(2026, 11, Math.max(1, 12 - (post.id % 10)));

  return {
    id: post.id,
    titulo: post.title,
    contenido: post.body,
    categoria,
    autorEmail: `redaccion${post.userId}@pulsoinformativo.com`,
    fechaPublicacion: fechaBase.toISOString().split('T')[0],
    vistas: post.views ?? 120,
    imagenUrl: IMAGENES_POR_CATEGORIA[categoria],
  };
};

const leerCache = (): Noticia[] | null => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Noticia[];
  } catch {
    return null;
  }
};

const guardarCache = (noticias: Noticia[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(noticias));
};

export const getNoticias = async (): Promise<Noticia[]> => {
  const cached = leerCache();
  if (cached && cached.length > 0) {
    await api.get<DummyPostsResponse>('/posts?limit=1');
    return cached;
  }

  const { data } = await api.get<DummyPostsResponse>('/posts?limit=12');
  const noticias = data.posts.map(adaptarPostANoticia);
  guardarCache(noticias);
  return noticias;
};

export const createNoticia = async (
  formData: NoticiaFormData,
  userId: number
): Promise<Noticia> => {
  const { data } = await api.post<DummyPost>('/posts/add', {
    title: formData.titulo,
    body: formData.contenido,
    tags: [formData.categoria.toLowerCase()],
    userId,
  });

  const actuales = leerCache() ?? [];
  const maxId = actuales.reduce((max, item) => Math.max(max, item.id), 251);
  const nuevoId = actuales.some((item) => item.id === data.id) ? maxId + 1 : data.id;

  const nuevaNoticia: Noticia = {
    id: nuevoId,
    titulo: formData.titulo,
    contenido: formData.contenido,
    categoria: formData.categoria,
    autorEmail: formData.autorEmail,
    fechaPublicacion: new Date().toISOString().split('T')[0],
    vistas: 1,
    imagenUrl:
      formData.imagenUrl.trim() || IMAGENES_POR_CATEGORIA[formData.categoria],
  };

  guardarCache([nuevaNoticia, ...actuales]);
  return nuevaNoticia;
};

export const updateNoticia = async (
  id: number,
  formData: NoticiaFormData
): Promise<Noticia> => {
  const apiId = id <= 251 ? id : 1;
  await api.put(`/posts/${apiId}`, {
    title: formData.titulo,
    body: formData.contenido,
    tags: [formData.categoria.toLowerCase()],
  });

  const actuales = leerCache() ?? [];
  let actualizada: Noticia | null = null;

  const nuevaLista = actuales.map((item) => {
    if (item.id === id) {
      actualizada = {
        ...item,
        titulo: formData.titulo,
        contenido: formData.contenido,
        categoria: formData.categoria,
        autorEmail: formData.autorEmail,
        imagenUrl:
          formData.imagenUrl.trim() || IMAGENES_POR_CATEGORIA[formData.categoria],
      };
      return actualizada;
    }
    return item;
  });

  guardarCache(nuevaLista);

  if (!actualizada) {
    throw new Error('No se encontró la noticia para actualizar');
  }

  return actualizada;
};

export const deleteNoticia = async (id: number): Promise<void> => {
  const apiId = id <= 251 ? id : 1;
  await api.delete(`/posts/${apiId}`);

  const actuales = leerCache() ?? [];
  const filtradas = actuales.filter((item) => item.id !== id);
  guardarCache(filtradas);
};

export const CATEGORIAS = CATEGORIAS_DISPONIBLES;
export const IMAGENES_DEFAULT = IMAGENES_POR_CATEGORIA;