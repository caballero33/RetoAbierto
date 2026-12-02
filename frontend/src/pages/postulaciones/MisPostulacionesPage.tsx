
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { listarMisPostulaciones, retirarPostulacion } from '../../api/postulaciones';
import { mensajeError } from '../../api/client';
import EstadoBadge from '../../components/EstadoBadge';
import type { Postulacion } from '../../types/retos';

export default function MisPostulacionesPage() {
  const [items, setItems] = useState<Postulacion[]>([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [retirandoId, setRetirandoId] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;

    const cargarPostulaciones = async () => {
      try {
        const resultado = await listarMisPostulaciones();

        if (activo) {
          setItems(resultado);
          setError('');
        }
      } catch (e) {
        if (activo) {
          setError(mensajeError(e));
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    cargarPostulaciones();

    return () => {
      activo = false;
    };
  }, []);

  const handleRetirar = async (postulacionId: string) => {
    setError('');
    setRetirandoId(postulacionId);
    try {
      await retirarPostulacion(postulacionId);
      const resultado = await listarMisPostulaciones();
      setItems(resultado);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setRetirandoId(null);
    }
  };

  return (
    <section>
      <div style={{ marginBottom: 20 }}>
        <Link to="/retos">← Volver a los retos</Link>
      </div>

      <h1>Mis postulaciones</h1>

      <p>
        Consulta las postulaciones que has enviado y revisa su estado.
      </p>

      {cargando && <p>Cargando postulaciones...</p>}

      {error && <p className="err">{error}</p>}

      {!cargando && !error && items.length === 0 && (
        <div className="card">
          <p>Aún no has postulado a ningún reto.</p>
          <Link to="/retos" className="btn">
            Explorar retos
          </Link>
        </div>
      )}

      {!cargando && items.length > 0 && (
        <div className="grid">
          {items.map((postulacion) => (
            <article key={postulacion.id} className="card">
              <EstadoBadge estado={postulacion.estado} />

              <h2>{postulacion.retoTitulo}</h2>

              <p>
                <strong>Equipo:</strong>{' '}
                {postulacion.equipo.nombre}
              </p>

              <p><strong>Propuesta:</strong></p>

              <p>
                {postulacion.propuesta.length > 140
                  ? postulacion.propuesta.slice(0, 140) + '...'
                  : postulacion.propuesta}
              </p>

              <small>
                Fecha de postulación:{' '}
                {new Date(postulacion.fechaPostulacion).toLocaleDateString('es-HN')}
              </small>

              <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 12, flexWrap: 'wrap' }}>
                <Link to={'/retos/' + postulacion.retoId}>
                  Ver reto
                </Link>

                {postulacion.estado === 'Aceptada' && (
                  <Link to="/asignaciones">
                    Ver asignaciones
                  </Link>
                )}

                {(postulacion.estado === 'Enviada' || postulacion.estado === 'EnRevision') && (
                  <button
                    className="btn gold"
                    disabled={retirandoId === postulacion.id}
                    onClick={() => handleRetirar(postulacion.id)}
                  >
                    {retirandoId === postulacion.id ? 'Retirando...' : 'Retirar postulación'}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
