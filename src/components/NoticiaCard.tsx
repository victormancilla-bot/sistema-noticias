import type { Noticia } from '../interfaces';

interface NoticiaCardProps {
  noticia: Noticia;
}

export function NoticiaCard({ noticia }: NoticiaCardProps) {
  return (
    <article className="news-card">
      <div className="news-card-media">
        <img
          src={noticia.imagenUrl}
          alt={`Imagen ilustrativa de la noticia: ${noticia.titulo}`}
          loading="lazy"
        />
        <span className="category-badge">{noticia.categoria}</span>
      </div>

      <div className="news-card-body">
        <div className="news-meta">
          <time dateTime={noticia.fechaPublicacion}>{noticia.fechaPublicacion}</time>
          <span>{noticia.vistas} lecturas</span>
        </div>

        <h3>{noticia.titulo}</h3>
        <p className="news-excerpt">{noticia.contenido}</p>

        <div className="news-author">
          <span>Redacción: {noticia.autorEmail}</span>
        </div>
      </div>
    </article>
  );
}