import { useEffect, useState } from 'react';
import {
  cambiarEstadoBeca,
  crearBeca,
  listarBecas,
  listarEstudiantes,
} from '../../api/estudiantes';
import { mensajeError } from '../../api/client';
import { useAuth } from '../../auth/useAuth';
import EstadoBadge from '../../components/EstadoBadge';
import type { BecaDto, BecaEstado, EstudianteResumen } from '../../types/plataforma';

export default function BecasPage() {
  const { sesion } = useAuth();
  const esAdminUni = sesion?.usuario.rol === 'AdminUniversidad';

  const [becas, setBecas] = useState<BecaDto[]>([]);
  const [estudiantes, setEstudiantes] = useState<EstudianteResumen[]>([]);
  const [estudianteId, setEstudianteId] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let activo = true;
    const cargar = async () => {
      try {
        const listaBecas = await listarBecas();
        if (activo) {
          setBecas(listaBecas);
          setError('');
        }
        if (esAdminUni) {
          const resEst = await listarEstudiantes({ pagina: 1, tamano: 100 });
          if (activo) setEstudiantes(resEst.items);
        }
      } catch (e) {
        if (activo) setError(mensajeError(e));
      } finally {
        if (activo) setCargando(false);
      }
    };
    void cargar();
    return () => { activo = false; };
  }, [esAdminUni, tick]);

  const onCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!estudianteId || !fechaInicio || !fechaFin) return;
    setError('');
    setProcesando(true);
    try {
      await crearBeca({ estudianteId, fechaInicio, fechaFin });
      setEstudianteId('');
      setFechaInicio('');
      setFechaFin('');
      setTick((t) => t + 1);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setProcesando(false);
    }
  };

  const cambiarEstado = async (id: string, estado: BecaEstado) => {
    setError('');
    setProcesando(true);
    try {
      await cambiarEstadoBeca(id, estado);
      setTick((t) => t + 1);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setProcesando(false);
    }
  };

  const nombreEstudiante = (id: string) =>
    estudiantes.find((e) => e.id === id)?.nombre ?? id;

  return (
    <section style={{ display: 'grid', gap: 24 }}>
      <div>
        <h1>{esAdminUni ? 'Gestión de becas' : 'Mis becas'}</h1>
        <p>
          {esAdminUni
            ? 'Asigna y valida becas para los estudiantes de tu universidad.'
            : 'Consulta el estado de tus becas registradas.'}
        </p>
      </div>

      {esAdminUni && (
        <form onSubmit={onCrear} className="card" style={{ display: 'grid', gap: 12, maxWidth: 540 }}>
          <h2>Registrar beca</h2>
          <select
            className="input"
            value={estudianteId}
            onChange={(e) => setEstudianteId(e.target.value)}
            required
          >
            <option value="">Selecciona un estudiante</option>
            {estudiantes.map((est) => (
              <option key={est.id} value={est.id}>
                {est.nombre} ({est.carrera})
              </option>
            ))}
          </select>

          <label htmlFor="becaInicio">Fecha de inicio</label>
          <input
            id="becaInicio"
            className="input"
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
            required
          />

          <label htmlFor="becaFin">Fecha de fin</label>
          <input
            id="becaFin"
            className="input"
            type="date"
            min={fechaInicio || undefined}
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
            required
          />

          <button className="btn" disabled={procesando || !estudianteId || !fechaInicio || !fechaFin}>
            {procesando ? 'Guardando...' : 'Crear beca'}
          </button>
        </form>
      )}

      {error && <p className="err">{error}</p>}

      {cargando ? (
        <p>Cargando becas...</p>
      ) : becas.length === 0 ? (
        <div className="card"><p>No hay becas registradas.</p></div>
      ) : (
        <div className="grid">
          {becas.map((b) => (
            <article key={b.id} className="card" style={{ display: 'grid', gap: 8 }}>
              <div><EstadoBadge estado={b.estado} /></div>
              {esAdminUni && <h3>{nombreEstudiante(b.estudianteId)}</h3>}
              <p><strong>Inicio:</strong> {b.fechaInicio}</p>
              <p><strong>Fin:</strong> {b.fechaFin}</p>
              {b.validadaPor && <small>Validada por: {b.validadaPor}</small>}

              {esAdminUni && b.estado === 'Pendiente' && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                  <button className="btn" disabled={procesando} onClick={() => void cambiarEstado(b.id, 'Validada')}>
                    Validar
                  </button>
                  <button className="btn gold" disabled={procesando} onClick={() => void cambiarEstado(b.id, 'Rechazada')}>
                    Rechazar
                  </button>
                </div>
              )}

              {esAdminUni && b.estado === 'Validada' && (
                <button className="btn gold" disabled={procesando} onClick={() => void cambiarEstado(b.id, 'Finalizada')}>
                  Finalizar
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
