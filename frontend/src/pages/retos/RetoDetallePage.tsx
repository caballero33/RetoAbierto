
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  cambiarEstadoReto,
  eliminarReto,
  obtenerRecomendaciones,
  obtenerReto,
} from '../../api/retos';
import { crearEquipo, obtenerEquipo } from '../../api/equipos';
import { crearPostulacion } from '../../api/postulaciones';
import { mensajeError } from '../../api/client';
import { useAuth } from '../../auth/useAuth';
import EstadoBadge from '../../components/EstadoBadge';
import type { Equipo, Reto, RetoEstado } from '../../types/retos';
import type { RecomendacionDto } from '../../types/plataforma';

export default function RetoDetallePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { sesion } = useAuth();
  const rol = sesion?.usuario.rol;
  const estudianteId = sesion?.usuario.estudianteId;
  const equipoStorageKey = estudianteId && id ? `ra_equipo_${estudianteId}_${id}` : null;

  const [reto, setReto] = useState<Reto>();
  const [equipo, setEquipo] = useState<Equipo>();
  const [recomendaciones, setRecomendaciones] = useState<RecomendacionDto[] | null>(null);
  const [nombreEquipo, setNombreEquipo] = useState('');
  const [propuesta, setPropuesta] = useState('');
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  useEffect(() => {
    let activo = true;

    const cargarReto = async () => {
      if (!id) {
        setError('No se proporcionó el identificador del reto.');
        setCargando(false);
        return;
      }

      try {
        const resultado = await obtenerReto(id);

        if (activo) {
          setReto(resultado);
          setError('');
        }

        if (rol === 'Estudiante' && equipoStorageKey) {
          const savedEquipoId = localStorage.getItem(equipoStorageKey);
          if (savedEquipoId) {
            try {
              const equipoGuardado = await obtenerEquipo(savedEquipoId);
              if (activo) {
                setEquipo(equipoGuardado);
              }
            } catch {
              localStorage.removeItem(equipoStorageKey);
            }
          }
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

    cargarReto();

    return () => {
      activo = false;
    };
  }, [id, rol, equipoStorageKey]);

  const ejecutarAccion = async (accion: () => Promise<unknown>) => {
    setError('');
    setOk('');
    setProcesando(true);

    try {
      await accion();
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setProcesando(false);
    }
  };

  const cambiarEstado = async (nuevoEstado: RetoEstado, mensaje: string) => {
    if (!reto) return;

    await ejecutarAccion(async () => {
      await cambiarEstadoReto(reto.id, nuevoEstado);
      const actualizado = await obtenerReto(reto.id);
      setReto(actualizado);
      setOk(mensaje);
    });
  };

  const borrarReto = async () => {
    if (!reto) return;

    await ejecutarAccion(async () => {
      await eliminarReto(reto.id);
      navigate('/retos');
    });
  };

  const cargarRecomendaciones = async () => {
    if (!reto) return;

    await ejecutarAccion(async () => {
      const lista = await obtenerRecomendaciones(reto.id, 10);
      setRecomendaciones(lista);
    });
  };

  const crearMiEquipo = async () => {
    if (!reto || !nombreEquipo.trim()) return;

    await ejecutarAccion(async () => {
      const nuevoEquipo = await crearEquipo(reto.id, nombreEquipo.trim());
      if (equipoStorageKey) {
        localStorage.setItem(equipoStorageKey, nuevoEquipo.id);
      }
      setEquipo(nuevoEquipo);
      setOk('Tu equipo se creó correctamente. Ahora puedes enviar tu postulación.');
    });
  };

  const enviarPostulacion = async () => {
    if (!reto || !equipo || propuesta.trim().length < 50) return;

    await ejecutarAccion(async () => {
      await crearPostulacion(reto.id, {
        equipoId: equipo.id,
        propuesta: propuesta.trim(),
      });

      setOk('Tu postulación fue enviada correctamente.');
      setPropuesta('');
    });
  };

  if (cargando) {
    return <p>Cargando información del reto...</p>;
  }

  if (error && !reto) {
    return (
      <section>
        <p className="err">{error}</p>
        <Link to="/retos">Volver a los retos</Link>
      </section>
    );
  }

  if (!reto) {
    return <p>No se encontró el reto solicitado.</p>;
  }

  return (
    <section>
      <div style={{ marginBottom: 20 }}>
        <Link to="/retos">← Volver a los retos</Link>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
        flexWrap: 'wrap',
        marginBottom: 16,
      }}>
        <h1>{reto.titulo}</h1>
        <EstadoBadge estado={reto.estado} />
      </div>

      <p>
        <strong>Empresa:</strong> {reto.empresaNombre}
      </p>

      <p>
        <strong>Fecha límite:</strong>{' '}
        {new Date(reto.fechaLimite).toLocaleDateString('es-HN')}
      </p>

      <p>
        <strong>Horas estimadas:</strong> {reto.horasEstimadas} horas
      </p>

      <p>
        <strong>Máximo de integrantes:</strong> {reto.maxIntegrantes}
      </p>

      <div className="card" style={{ marginTop: 20 }}>
        <h2>Descripción</h2>
        <p>{reto.descripcion}</p>

        <h2>Entregables</h2>
        <p>{reto.entregables}</p>

        <h2>Habilidades requeridas</h2>

        {reto.habilidades.length === 0 ? (
          <p>No se especificaron habilidades.</p>
        ) : (
          <ul>
            {reto.habilidades.map((habilidad) => (
              <li key={habilidad.habilidadId}>
                {habilidad.nombre ?? habilidad.habilidadId}
                {' '}— Nivel requerido: {habilidad.nivelRequerido}
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && <p className="err">{error}</p>}
      {ok && <p>{ok}</p>}

      {rol === 'AdminEmpresa' && (
        <div style={{
          display: 'flex',
          gap: 12,
          flexWrap: 'wrap',
          marginTop: 20,
        }}>
          {reto.estado === 'Borrador' && (
            <>
              <button
                className="btn"
                disabled={procesando}
                onClick={() => void cambiarEstado('Abierto', 'El reto se publicó correctamente.')}
              >
                {procesando ? 'Procesando...' : 'Publicar reto'}
              </button>
              <button
                className="btn gold"
                disabled={procesando}
                onClick={() => void borrarReto()}
              >
                Eliminar borrador
              </button>
            </>
          )}

          {reto.estado === 'Abierto' && (
            <button
              className="btn"
              disabled={procesando}
              onClick={() => void cambiarEstado('EnCurso', 'El reto pasó a En curso.')}
            >
              Iniciar ejecución
            </button>
          )}

          {reto.estado === 'EnCurso' && (
            <button
              className="btn"
              disabled={procesando}
              onClick={() => void cambiarEstado('Cerrado', 'El reto fue cerrado.')}
            >
              Cerrar reto
            </button>
          )}

          {(reto.estado === 'Borrador' || reto.estado === 'Abierto' || reto.estado === 'EnCurso') && (
            <button
              className="btn gold"
              disabled={procesando}
              onClick={() => void cambiarEstado('Cancelado', 'El reto fue cancelado.')}
            >
              Cancelar reto
            </button>
          )}

          <Link
            to={'/retos/' + reto.id + '/postulaciones'}
            className="btn"
            style={{ textDecoration: 'none' }}
          >
            Ver postulaciones
          </Link>

          <button
            className="btn"
            disabled={procesando}
            onClick={() => void cargarRecomendaciones()}
          >
            Ver estudiantes recomendados (Matching)
          </button>
        </div>
      )}

      {rol === 'Evaluador' && (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 20 }}>
          <Link
            to={'/retos/' + reto.id + '/postulaciones'}
            className="btn"
            style={{ textDecoration: 'none' }}
          >
            Ver postulaciones
          </Link>
          <button
            className="btn"
            disabled={procesando}
            onClick={() => void cargarRecomendaciones()}
          >
            Ver estudiantes recomendados (Matching)
          </button>
        </div>
      )}

      {(rol === 'AdminEmpresa' || rol === 'Evaluador') && recomendaciones !== null && (
        <div className="card" style={{ marginTop: 20, display: 'grid', gap: 12 }}>
          <h2>Estudiantes recomendados</h2>
          {recomendaciones.length === 0 ? (
            <p>No hay estudiantes activos con perfil compatible todavía.</p>
          ) : (
            <div className="grid">
              {recomendaciones.map((rec) => (
                <article key={rec.estudianteId} className="card" style={{ display: 'grid', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{rec.nombre}</strong>
                    <span className="badge">{rec.puntajeTotal.toFixed(1)} pts</span>
                  </div>
                  <small>{rec.carrera}</small>
                  <small>
                    Habilidades: {rec.desglose.habilidades.puntaje.toFixed(1)} · Disponibilidad: {rec.desglose.disponibilidad.horasDisponibles}h / {rec.desglose.disponibilidad.horasRequeridas}h · Experiencia: {rec.desglose.experiencia.puntaje.toFixed(1)}
                  </small>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {rol === 'Estudiante' && reto.estado === 'Abierto' && (
        <div className="card" style={{
          marginTop: 24,
          display: 'grid',
          gap: 16,
        }}>
          {!equipo ? (
            <>
              <h2>Crear equipo</h2>
              <p>
                Crea tu equipo para participar en este reto.
                Quedarás registrado como líder.
              </p>

              <div>
                <label htmlFor="nombreEquipo">Nombre del equipo</label>
                <input
                  id="nombreEquipo"
                  className="input"
                  placeholder="Escribe el nombre del equipo"
                  value={nombreEquipo}
                  onChange={(e) => setNombreEquipo(e.target.value)}
                />
              </div>

              <button
                className="btn"
                disabled={!nombreEquipo.trim() || procesando}
                onClick={crearMiEquipo}
              >
                {procesando ? 'Creando...' : 'Crear equipo'}
              </button>
            </>
          ) : (
            <>
              <h2>Enviar postulación</h2>
              <p>
                Equipo: <strong>{equipo.nombre}</strong>
              </p>

              <div>
                <label htmlFor="propuesta">Describe tu propuesta</label>
                <textarea
                  id="propuesta"
                  className="input"
                  rows={5}
                  placeholder="Explica cómo tu equipo resolverá el reto..."
                  value={propuesta}
                  onChange={(e) => setPropuesta(e.target.value)}
                />
                <small>{propuesta.trim().length}/50 caracteres mínimos</small>
              </div>

              <button
                className="btn"
                disabled={propuesta.trim().length < 50 || procesando}
                onClick={enviarPostulacion}
              >
                {procesando ? 'Enviando...' : 'Enviar postulación'}
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
