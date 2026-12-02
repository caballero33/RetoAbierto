import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  cambiarEstadoAsignacion,
  cambiarEstadoMeta,
  crearEvaluacion,
  crearMeta,
  listarAvances,
  listarEvaluaciones,
  listarHoras,
  listarMetas,
  obtenerAsignacion,
  registrarAvance,
  registrarHoras,
} from '../../api/asignaciones';
import { mensajeError } from '../../api/client';
import { useAuth } from '../../auth/useAuth';
import EstadoBadge from '../../components/EstadoBadge';
import type {
  AsignacionDto,
  AsignacionEstado,
  AvanceDto,
  EvaluacionDto,
  MetaDto,
  MetaEstado,
  RegistroHorasDto,
} from '../../types/plataforma';

export default function AsignacionDetallePage() {
  const { id } = useParams<{ id: string }>();
  const { sesion } = useAuth();
  const rol = sesion?.usuario.rol;

  const esAdminEmpresa = rol === 'AdminEmpresa';
  const esEmpresaOEvaluador = rol === 'AdminEmpresa' || rol === 'Evaluador';
  const esEstudiante = rol === 'Estudiante';

  const [asignacion, setAsignacion] = useState<AsignacionDto | null>(null);
  const [metas, setMetas] = useState<MetaDto[]>([]);
  const [avancesPorMeta, setAvancesPorMeta] = useState<Record<string, AvanceDto[]>>({});
  const [horas, setHoras] = useState<RegistroHorasDto[]>([]);
  const [evaluaciones, setEvaluaciones] = useState<EvaluacionDto[]>([]);

  const [metaTitulo, setMetaTitulo] = useState('');
  const [metaDesc, setMetaDesc] = useState('');
  const [metaFecha, setMetaFecha] = useState('');

  const [avanceDesc, setAvanceDesc] = useState<Record<string, string>>({});
  const [avanceUrl, setAvanceUrl] = useState<Record<string, string>>({});

  const [horaFecha, setHoraFecha] = useState('');
  const [horaCantidad, setHoraCantidad] = useState(2);
  const [horaDesc, setHoraDesc] = useState('');

  const [calificacion, setCalificacion] = useState(5);
  const [comentarios, setComentarios] = useState('');

  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!id) return;
    let activo = true;
    const cargarTodo = async () => {
      try {
        const [asig, mts, hrs, evals] = await Promise.all([
          obtenerAsignacion(id),
          listarMetas(id),
          listarHoras(id),
          listarEvaluaciones(id),
        ]);
        const avancesEntries = await Promise.all(
          mts.map(async (m) => [m.id, await listarAvances(m.id)] as const)
        );
        if (!activo) return;
        setAsignacion(asig);
        setMetas(mts);
        setHoras(hrs);
        setEvaluaciones(evals);
        setAvancesPorMeta(Object.fromEntries(avancesEntries));
        const hoy = new Date().toISOString().slice(0, 10);
        const fechaPorDefecto = hoy >= asig.fechaInicio && hoy <= asig.fechaFin ? hoy : asig.fechaInicio;
        setHoraFecha((prev) => prev || fechaPorDefecto);
        setError('');
      } catch (e) {
        if (activo) setError(mensajeError(e));
      } finally {
        if (activo) setCargando(false);
      }
    };
    void cargarTodo();
    return () => { activo = false; };
  }, [id, tick]);

  const cambiarEstado = async (estado: AsignacionEstado) => {
    if (!id) return;
    setError('');
    setOk('');
    setProcesando(true);
    try {
      await cambiarEstadoAsignacion(id, estado);
      setOk(`Asignación marcada como ${estado}.`);
      setTick((t) => t + 1);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setProcesando(false);
    }
  };

  const onCrearMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !metaTitulo.trim() || !metaFecha) return;
    setError('');
    setOk('');
    setProcesando(true);
    try {
      await crearMeta(id, {
        titulo: metaTitulo.trim(),
        descripcion: metaDesc.trim() || undefined,
        fechaLimite: metaFecha,
      });
      setMetaTitulo('');
      setMetaDesc('');
      setMetaFecha('');
      setOk('Meta creada correctamente.');
      setTick((t) => t + 1);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setProcesando(false);
    }
  };

  const onCambiarEstadoMeta = async (metaId: string, estado: MetaEstado) => {
    setError('');
    setProcesando(true);
    try {
      await cambiarEstadoMeta(metaId, estado);
      setTick((t) => t + 1);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setProcesando(false);
    }
  };

  const onRegistrarAvance = async (metaId: string) => {
    const desc = avanceDesc[metaId]?.trim();
    if (!desc) return;
    setError('');
    setOk('');
    setProcesando(true);
    try {
      await registrarAvance(metaId, {
        descripcion: desc,
        evidenciaUrl: avanceUrl[metaId]?.trim() || undefined,
      });
      setAvanceDesc((prev) => ({ ...prev, [metaId]: '' }));
      setAvanceUrl((prev) => ({ ...prev, [metaId]: '' }));
      setOk('Avance registrado correctamente.');
      setTick((t) => t + 1);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setProcesando(false);
    }
  };

  const onRegistrarHoras = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !horaFecha) return;
    setError('');
    setOk('');
    setProcesando(true);
    try {
      await registrarHoras(id, {
        fecha: horaFecha,
        horas: horaCantidad,
        descripcion: horaDesc.trim() || undefined,
      });
      setHoraFecha('');
      setHoraDesc('');
      setOk('Horas registradas correctamente.');
      setTick((t) => t + 1);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setProcesando(false);
    }
  };

  const onCrearEvaluacion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setError('');
    setOk('');
    setProcesando(true);
    try {
      await crearEvaluacion(id, {
        calificacion,
        comentarios: comentarios.trim() || undefined,
      });
      setComentarios('');
      setOk('Evaluación registrada correctamente.');
      setTick((t) => t + 1);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setProcesando(false);
    }
  };

  if (cargando) return <p>Cargando asignación...</p>;
  if (!asignacion) return <p className="err">{error || 'Asignación no encontrada.'}</p>;

  return (
    <section style={{ display: 'grid', gap: 24 }}>
      <div>
        <Link to="/asignaciones">← Volver a asignaciones</Link>
      </div>

      <div className="card" style={{ display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h1>{asignacion.retoTitulo}</h1>
          <EstadoBadge estado={asignacion.estado} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
          {asignacion.empresaNombre && (
            <div><strong>Empresa:</strong> {asignacion.empresaNombre}</div>
          )}
          <div><strong>Equipo:</strong> {asignacion.equipoNombre}</div>
          <div><strong>Período:</strong> {asignacion.fechaInicio} → {asignacion.fechaFin}</div>
          <div>
            <strong>Horas registradas:</strong> {asignacion.horasRegistradas}
            {asignacion.horasEstimadas ? ` / ${asignacion.horasEstimadas} h` : ' h'}
          </div>
          <div>
            <strong>Metas cumplidas:</strong> {asignacion.metasCumplidas ?? metas.filter((m) => m.estado === 'Cumplida').length} / {asignacion.totalMetas ?? metas.length}
          </div>
          <div>
            <Link to={`/retos/${asignacion.retoId}`}>Ver detalle del reto</Link>
          </div>
        </div>

        {asignacion.retoDescripcion && (
          <div>
            <strong>Descripción del reto:</strong>
            <p style={{ margin: '4px 0' }}>{asignacion.retoDescripcion}</p>
          </div>
        )}

        {asignacion.retoEntregables && (
          <div>
            <strong>Entregables esperados:</strong>
            <p style={{ margin: '4px 0' }}>{asignacion.retoEntregables}</p>
          </div>
        )}

        {asignacion.propuesta && (
          <div>
            <strong>Propuesta aceptada del equipo:</strong>
            <p style={{ margin: '4px 0' }}>{asignacion.propuesta}</p>
          </div>
        )}

        {asignacion.integrantes && asignacion.integrantes.length > 0 && (
          <div>
            <strong>Integrantes del equipo:</strong>
            <ul style={{ marginTop: 6 }}>
              {asignacion.integrantes.map((int) => (
                <li key={int.estudianteId}>
                  {int.nombre} ({int.carrera}){' '}
                  {int.esLider && <span className="badge">Líder</span>}
                </li>
              ))}
            </ul>
          </div>
        )}

        {esAdminEmpresa && asignacion.estado === 'EnCurso' && (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
            <button className="btn" disabled={procesando} onClick={() => void cambiarEstado('Completada')}>
              Marcar como completada
            </button>
            <button className="btn gold" disabled={procesando} onClick={() => void cambiarEstado('Cancelada')}>
              Cancelar asignación
            </button>
          </div>
        )}
      </div>

      {asignacion.estado !== 'EnCurso' && (
        <div className="card">
          <small>
            Esta asignación está en estado <strong>{asignacion.estado}</strong>; el registro de nuevas metas, avances y horas está cerrado.
          </small>
        </div>
      )}

      {error && <p className="err">{error}</p>}
      {ok && <p style={{ color: '#1B7F79', fontWeight: 600 }}>{ok}</p>}

      <div className="card" style={{ display: 'grid', gap: 16 }}>
        <h2>Metas y avances</h2>

        {esEmpresaOEvaluador && asignacion.estado === 'EnCurso' && (
          <form onSubmit={onCrearMeta} style={{ display: 'grid', gap: 10, maxWidth: 540 }}>
            <input
              className="input"
              placeholder="Título de la meta"
              value={metaTitulo}
              onChange={(e) => setMetaTitulo(e.target.value)}
              required
            />
            <textarea
              className="input"
              rows={2}
              placeholder="Descripción (opcional)"
              value={metaDesc}
              onChange={(e) => setMetaDesc(e.target.value)}
            />
            <label htmlFor="metaFecha">Fecha límite de la meta</label>
            <input
              id="metaFecha"
              className="input"
              type="date"
              value={metaFecha}
              onChange={(e) => setMetaFecha(e.target.value)}
              required
            />
            <button className="btn" disabled={procesando}>Agregar meta</button>
          </form>
        )}

        {metas.length === 0 ? (
          <p>No hay metas definidas aún.</p>
        ) : (
          <div style={{ display: 'grid', gap: 14 }}>
            {metas.map((m) => (
              <article key={m.id} className="card" style={{ display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <strong>{m.titulo}</strong>
                  <EstadoBadge estado={m.estado} />
                </div>
                {m.descripcion && <p>{m.descripcion}</p>}
                <small>Fecha límite: {m.fechaLimite}</small>

                {esEmpresaOEvaluador && (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {(['Pendiente', 'EnProgreso', 'Cumplida'] as MetaEstado[]).map((est) => (
                      <button
                        key={est}
                        className="btn gold"
                        disabled={procesando || m.estado === est}
                        onClick={() => void onCambiarEstadoMeta(m.id, est)}
                      >
                        {est}
                      </button>
                    ))}
                  </div>
                )}

                <div>
                  <strong>Avances:</strong>
                  {(avancesPorMeta[m.id] ?? []).length === 0 ? (
                    <p>Sin avances registrados.</p>
                  ) : (
                    <ul>
                      {(avancesPorMeta[m.id] ?? []).map((av) => (
                        <li key={av.id}>
                          <strong>{av.estudianteNombre}:</strong> {av.descripcion}
                          {av.evidenciaUrl && (
                            <> — <a href={av.evidenciaUrl} target="_blank" rel="noreferrer">Evidencia</a></>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {esEstudiante && asignacion.estado === 'EnCurso' && (
                  <div style={{ display: 'grid', gap: 8 }}>
                    <textarea
                      className="input"
                      rows={2}
                      placeholder="Describe tu avance..."
                      value={avanceDesc[m.id] ?? ''}
                      onChange={(e) => setAvanceDesc((prev) => ({ ...prev, [m.id]: e.target.value }))}
                    />
                    <input
                      className="input"
                      placeholder="URL de evidencia (opcional, ej. https://github.com/...)"
                      value={avanceUrl[m.id] ?? ''}
                      onChange={(e) => setAvanceUrl((prev) => ({ ...prev, [m.id]: e.target.value }))}
                    />
                    <button
                      className="btn"
                      disabled={procesando || !(avanceDesc[m.id] ?? '').trim()}
                      onClick={() => void onRegistrarAvance(m.id)}
                    >
                      Registrar avance
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      <div className="card" style={{ display: 'grid', gap: 14 }}>
        <h2>Registro de horas</h2>

        {esEstudiante && asignacion.estado === 'EnCurso' && (
          <form onSubmit={onRegistrarHoras} style={{ display: 'grid', gap: 10, maxWidth: 480 }}>
            <label htmlFor="horaFecha">
              Fecha (entre {asignacion.fechaInicio} y {asignacion.fechaFin})
            </label>
            <input
              id="horaFecha"
              className="input"
              type="date"
              min={asignacion.fechaInicio}
              max={asignacion.fechaFin}
              value={horaFecha}
              onChange={(e) => setHoraFecha(e.target.value)}
              required
            />
            <label htmlFor="horaCantidad">Horas trabajadas (1 a 24)</label>
            <input
              id="horaCantidad"
              className="input"
              type="number"
              min={1}
              max={24}
              value={horaCantidad}
              onChange={(e) => setHoraCantidad(Number(e.target.value))}
              required
            />
            <input
              className="input"
              placeholder="Actividad realizada (opcional)"
              value={horaDesc}
              onChange={(e) => setHoraDesc(e.target.value)}
            />
            <button className="btn" disabled={procesando}>Registrar horas</button>
          </form>
        )}

        {horas.length === 0 ? (
          <p>No hay horas registradas todavía.</p>
        ) : (
          <ul>
            {horas.map((h) => (
              <li key={h.id}>
                <strong>{h.fecha}</strong> · {h.estudianteNombre} — {h.horas} h
                {h.descripcion ? ` (${h.descripcion})` : ''}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card" style={{ display: 'grid', gap: 14 }}>
        <h2>Evaluaciones</h2>

        {esEmpresaOEvaluador && asignacion.estado === 'Completada' && (
          <form onSubmit={onCrearEvaluacion} style={{ display: 'grid', gap: 10, maxWidth: 480 }}>
            <label htmlFor="calif">Calificación (1 a 5)</label>
            <select
              id="calif"
              className="input"
              value={calificacion}
              onChange={(e) => setCalificacion(Number(e.target.value))}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            <textarea
              className="input"
              rows={2}
              placeholder="Comentarios de evaluación (opcional)"
              value={comentarios}
              onChange={(e) => setComentarios(e.target.value)}
            />
            <button className="btn" disabled={procesando}>Registrar evaluación</button>
          </form>
        )}

        {esEmpresaOEvaluador && asignacion.estado !== 'Completada' && (
          <small>Las evaluaciones se habilitan cuando la asignación esté en estado Completada.</small>
        )}

        {evaluaciones.length === 0 ? (
          <p>No hay evaluaciones registradas.</p>
        ) : (
          <ul>
            {evaluaciones.map((ev) => (
              <li key={ev.id}>
                <strong>Calificación {ev.calificacion}/5</strong> por {ev.evaluadoPor}
                {ev.comentarios ? ` — "${ev.comentarios}"` : ''}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
