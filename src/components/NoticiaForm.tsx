import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { CATEGORIAS } from '../services/noticiasService';
import type {
  CategoriaNoticia,
  Noticia,
  NoticiaFormData,
} from '../interfaces';

interface NoticiaFormProps {
  editingNoticia: Noticia | null;
  onSubmit: (data: NoticiaFormData) => Promise<void>;
  onCancelEdit: () => void;
  submitting: boolean;
}

interface FormErrors {
  titulo?: string;
  contenido?: string;
  autorEmail?: string;
  imagenUrl?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_REGEX = /^https?:\/\/.+/i;

export function NoticiaForm({
  editingNoticia,
  onSubmit,
  onCancelEdit,
  submitting,
}: NoticiaFormProps) {
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [categoria, setCategoria] = useState<CategoriaNoticia>('Tecnología');
  const [autorEmail, setAutorEmail] = useState('');
  const [imagenUrl, setImagenUrl] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (editingNoticia) {
      setTitulo(editingNoticia.titulo);
      setContenido(editingNoticia.contenido);
      setCategoria(editingNoticia.categoria);
      setAutorEmail(editingNoticia.autorEmail);
      setImagenUrl(editingNoticia.imagenUrl);
      setErrors({});
    } else {
      setTitulo('');
      setContenido('');
      setCategoria('Tecnología');
      setAutorEmail('');
      setImagenUrl('');
      setErrors({});
    }
  }, [editingNoticia]);

  const validarFormulario = (): boolean => {
    const nuevosErrores: FormErrors = {};

    if (!titulo.trim()) {
      nuevosErrores.titulo = 'El titular es obligatorio.';
    } else if (titulo.trim().length < 8) {
      nuevosErrores.titulo = 'El titular debe tener al menos 8 caracteres.';
    }

    if (!contenido.trim()) {
      nuevosErrores.contenido = 'El cuerpo de la noticia es obligatorio.';
    } else if (contenido.trim().length < 20) {
      nuevosErrores.contenido =
        'El contenido debe tener al menos 20 caracteres.';
    }

    if (!autorEmail.trim()) {
      nuevosErrores.autorEmail = 'El correo del redactor es obligatorio.';
    } else if (!EMAIL_REGEX.test(autorEmail.trim())) {
      nuevosErrores.autorEmail =
        'Ingresa un correo válido (ejemplo: redactor@medio.com).';
    }

    if (imagenUrl.trim() && !URL_REGEX.test(imagenUrl.trim())) {
      nuevosErrores.imagenUrl =
        'La URL de la imagen debe comenzar con http:// o https://.';
    }

    setErrors(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validarFormulario()) return;

    await onSubmit({
      titulo: titulo.trim(),
      contenido: contenido.trim(),
      categoria,
      autorEmail: autorEmail.trim(),
      imagenUrl: imagenUrl.trim(),
    });

    if (!editingNoticia) {
      setTitulo('');
      setContenido('');
      setCategoria('Tecnología');
      setAutorEmail('');
      setImagenUrl('');
      setErrors({});
    }
  };

  return (
    <section className="panel-card" aria-labelledby="form-noticia-titulo">
      <div className="panel-card-header">
        <h2 id="form-noticia-titulo">
          {editingNoticia
            ? `Editar noticia #${editingNoticia.id}`
            : 'Publicar nueva noticia'}
        </h2>
        {editingNoticia && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={onCancelEdit}
          >
            Cancelar edición
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="crud-form" noValidate>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="noticia-titulo">Titular de la noticia *</label>
            <input
              id="noticia-titulo"
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej. Avances en inteligencia artificial aplicada a la educación"
              aria-invalid={Boolean(errors.titulo)}
            />
            {errors.titulo && (
              <span className="field-error" role="alert">
                {errors.titulo}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="noticia-categoria">Categoría *</label>
            <select
              id="noticia-categoria"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value as CategoriaNoticia)}
            >
              {CATEGORIAS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="noticia-email">Correo del redactor *</label>
            <input
              id="noticia-email"
              type="email"
              value={autorEmail}
              onChange={(e) => setAutorEmail(e.target.value)}
              placeholder="redactor@pulsoinformativo.com"
              aria-invalid={Boolean(errors.autorEmail)}
            />
            {errors.autorEmail && (
              <span className="field-error" role="alert">
                {errors.autorEmail}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="noticia-imagen">URL de imagen (opcional)</label>
            <input
              id="noticia-imagen"
              type="url"
              value={imagenUrl}
              onChange={(e) => setImagenUrl(e.target.value)}
              placeholder="https://... (si se deja vacío se asigna una por categoría)"
              aria-invalid={Boolean(errors.imagenUrl)}
            />
            {errors.imagenUrl && (
              <span className="field-error" role="alert">
                {errors.imagenUrl}
              </span>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="noticia-contenido">Contenido de la noticia *</label>
          <textarea
            id="noticia-contenido"
            rows={4}
            value={contenido}
            onChange={(e) => setContenido(e.target.value)}
            placeholder="Redacta el desarrollo informativo completo (mínimo 20 caracteres)..."
            aria-invalid={Boolean(errors.contenido)}
          />
          {errors.contenido && (
            <span className="field-error" role="alert">
              {errors.contenido}
            </span>
          )}
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting
              ? 'Guardando...'
              : editingNoticia
              ? 'Actualizar noticia'
              : 'Publicar noticia'}
          </button>
        </div>
      </form>
    </section>
  );
}