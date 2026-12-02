import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listarAsignaciones } from '../../api/asignaciones';
import { mensajeError } from '../../api/client';
import EstadoBadge from '../../components/EstadoBadge';
import type { AsignacionDto, AsignacionEstado } from '../../types/plataforma';

export default function AsignacionesPage() {
  const [items, setItems] = useState<AsignacionDto[]>([]);
  const [estado, setEstado] = useState<AsignacionEstado | ''>('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;

    const cargar = async () => {
      setCargando(true);
      setError('');
      try {
        const lista = await listarAsignaciones(estado || undefined);
        if (activo) {
          setItems(lista);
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

    void cargar();
    return () => {
      activo = false;
    };
  }, [estado]);

  return (
    <section style={{ display: 'grid', gap: 20 }}>
      <div>
        <h1>Asignaciones y seguimiento</h1>
        <p>Consulta los proyectos en ejecución, metas, horas registradas y evaluaciones.</p>
      </div>

      <div className="card" style={{ maxWidth: 320 }}>
        <label htmlFor="estadoAsig">Filtrar por estado</label>
        <select
          id="estadoAsig"
          className="input"
          value={estado}
          onChange={(e) => setEstado(e.target.value as AsignacionEstado | '')}
        >
          <option value="">Todos los estados</option>
          <option value="EnCurso">En curso</option>
          <option value="Completada">Completada</option>
          <option value="Cancelada">Cancelada</option>
        </select>
      </div>

      {cargando && <p>Cargando asignaciones...</p>}
      {error && <p className="err">{error}</p>}

      {!cargando && !error && items.length === 0 && (
        <div className="card">
          <p>No hay asignaciones disponibles para mostrar.</p>
        </div>
      )}

      {!cargando && items.length > 0 && (
        <div className="grid">
          {items.map((a) => (
            <article key={a.id} className="card" style={{ display: 'grid', gap: 8 }}>
              <div><EstadoBadge estado={a.estado} /></div>
              <h2>{a.retoTitulo}</h2>
              {a.empresaNombre && <p><strong>Empresa:</strong> {a.empresaNombre}</p>}
              <p><strong>Equipo:</strong> {a.equipoNombre}</p>
              <p><strong>Período:</strong> {a.fechaInicio} → {a.fechaFin}</p>
              <p>
                <strong>Horas:</strong> {a.horasRegistradas}
                {a.horasEstimadas ? ` / ${a.horasEstimadas} h` : ' h'}
              </p>
              {typeof a.totalMetas === 'number' && (
                <p>
                  <strong>Metas:</strong> {a.metasCumplidas ?? 0} / {a.totalMetas} cumplidas
                </p>
              )}
              <Link to={`/asignaciones/${a.id}`} className="btn" style={{ textDecoration: 'none', textAlign: 'center' }}>
                Ver seguimiento
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
