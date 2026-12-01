
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import {
  listarPostulacionesPorReto,
  cambiarEstadoPostulacion,
} from '../../api/postulaciones';
import { mensajeError } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import EstadoBadge from '../../components/EstadoBadge';
import type {
  Postulacion,
  PostulacionEstado,
} from '../../types/retos';

export default function PostulacionesRetoPage() {
  const { id } = useParams();
  const { sesion } = useAuth();

  const esAdminEmpresa = sesion?.usuario.rol === 'AdminEmpresa';

  const [items, setItems] = useState<Postulacion[]>([]);
  const [estado, setEstado] = useState<PostulacionEstado | ''>('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);

  useEffect(() => {
    if (!id) return;

    let activo = true;

    const cargarPostulaciones = async () => {
      setCargando(true);
      setError('');

      try {
        const resultado = await listarPostulacionesPorReto(
          id,
          estado || undefined
        );

        if (activo) {
          setItems(resultado);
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
  }, [id, estado]);

  const actualizarEstado = async (
    postulacionId: string,
    nuevoEstado: PostulacionEstado
  ) => {
    try {
      setActualizando(true);
      setError('');

      await cambiarEstadoPostulacion(postulacionId, nuevoEstado);

      if (!id) return;

      const resultado = await listarPostulacionesPorReto(
        id,
        estado || undefined
      );

      setItems(resultado);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setActualizando(false);
    }
  };

  return (
    <section>
      <div style={{ marginBottom: 20 }}>
        <Link to={id ? `/retos/${id}` : '/retos'}>
          ← Volver al reto
        </Link>
      </div>

      <h1>Postulaciones recibidas</h1>

      <p>
        Consulta las propuestas enviadas por los equipos para este reto.
      </p>

      <div style={{ marginBottom: 20 }}>
        <label htmlFor="filtroEstado">
          Filtrar por estado:
        </label>

        <select
          id="filtroEstado"
          className="input"
          value={estado}
          onChange={(e) =>
            setEstado(e.target.value as PostulacionEstado | '')
          }
        >
          <option value="">Todos los estados</option>
          <option value="Enviada">Enviada</option>
          <option value="EnRevision">En revisión</option>
          <option value="Aceptada">Aceptada</option>
          <option value="Rechazada">Rechazada</option>
          <option value="Retirada">Retirada</option>
        </select>
      </div>

      {cargando && <p>Cargando postulaciones...</p>}

      {error && <p className="err">{error}</p>}

      {!cargando && !error && items.length === 0 && (
        <div className="card">
          <p>No hay postulaciones para mostrar.</p>
        </div>
      )}

      {!cargando && items.length > 0 && (
        <div className="grid">
          {items.map((postulacion) => (
            <article key={postulacion.id} className="card">
              <EstadoBadge estado={postulacion.estado} />

              <h2>{postulacion.equipo.nombre}</h2>

              <p>
                <strong>Propuesta:</strong>
              </p>

              <p>{postulacion.propuesta}</p>

              <small>
                Fecha de postulación:{' '}
                {new Date(
                  postulacion.fechaPostulacion
                ).toLocaleDateString('es-HN')}
              </small>

              {esAdminEmpresa && (
                <div
                  style={{
                    display: 'flex',
                    gap: 10,
                    flexWrap: 'wrap',
                    marginTop: 16,
                  }}
                >
                  {postulacion.estado === 'Enviada' && (
                    <button
                      className="btn"
                      disabled={actualizando}
                      onClick={() =>
                        actualizarEstado(
                          postulacion.id,
                          'EnRevision'
                        )
                      }
                    >
                      Enviar a revisión
                    </button>
                  )}

                  {postulacion.estado !== 'Aceptada' &&
                    postulacion.estado !== 'Rechazada' &&
                    postulacion.estado !== 'Retirada' && (
                      <>
                        <button
                          className="btn"
                          disabled={actualizando}
                          onClick={() =>
                            actualizarEstado(
                              postulacion.id,
                              'Aceptada'
                            )
                          }
                        >
                          Aceptar
                        </button>

                        <button
                          className="btn"
                          disabled={actualizando}
                          onClick={() =>
                            actualizarEstado(
                              postulacion.id,
                              'Rechazada'
                            )
                          }
                        >
                          Rechazar
                        </button>
                      </>
                    )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
