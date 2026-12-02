import { useEffect, useState } from 'react';
import {
  cambiarEstadoEmpresaAdmin,
  crearHabilidad,
  listarEmpresasAdmin,
} from '../../api/admin';
import { listarHabilidades } from '../../api/retos';
import { mensajeError } from '../../api/client';
import type { EmpresaDto } from '../../types/plataforma';
import type { Habilidad } from '../../types/retos';

export default function EmpresasAdminPage() {
  const [empresas, setEmpresas] = useState<EmpresaDto[]>([]);
  const [habilidades, setHabilidades] = useState<Habilidad[]>([]);
  const [nuevaHabilidad, setNuevaHabilidad] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let activo = true;
    const cargarTodo = async () => {
      try {
        const [resEmp, resHab] = await Promise.all([
          listarEmpresasAdmin(1, 50),
          listarHabilidades(),
        ]);
        if (activo) {
          setEmpresas(resEmp.items);
          setHabilidades(resHab);
        }
      } catch (e) {
        if (activo) setError(mensajeError(e));
      } finally {
        if (activo) setCargando(false);
      }
    };
    void cargarTodo();
    return () => { activo = false; };
  }, [tick]);

  const toggleEmpresa = async (emp: EmpresaDto) => {
    setError('');
    setProcesando(true);
    try {
      await cambiarEstadoEmpresaAdmin(emp.id, !emp.activa);
      setTick((t) => t + 1);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setProcesando(false);
    }
  };

  const agregarHabilidad = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevaHabilidad.trim()) return;
    setError('');
    setProcesando(true);
    try {
      await crearHabilidad(nuevaHabilidad.trim());
      setNuevaHabilidad('');
      const resHab = await listarHabilidades();
      setHabilidades(resHab);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setProcesando(false);
    }
  };

  return (
    <section style={{ display: 'grid', gap: 24 }}>
      <div>
        <h1>Administración de empresas y habilidades</h1>
        <p>Supervisa las empresas registradas y mantén el catálogo global de habilidades.</p>
      </div>

      {error && <p className="err">{error}</p>}

      <div>
        <h2>Empresas registradas</h2>
        {cargando ? (
          <p>Cargando empresas...</p>
        ) : empresas.length === 0 ? (
          <div className="card"><p>No hay empresas registradas aún.</p></div>
        ) : (
          <div className="grid">
            {empresas.map((emp) => (
              <article key={emp.id} className="card" style={{ display: 'grid', gap: 8 }}>
                <div>
                  <span className="badge">{emp.activa ? 'Activa' : 'Inactiva'}</span>
                </div>
                <h3>{emp.nombre}</h3>
                <p>{emp.correo}</p>
                {emp.descripcion && <p>{emp.descripcion}</p>}
                <button
                  className="btn gold"
                  disabled={procesando}
                  onClick={() => void toggleEmpresa(emp)}
                >
                  {emp.activa ? 'Desactivar' : 'Activar'}
                </button>
              </article>
            ))}
          </div>
        )}
      </div>

      <div className="card" style={{ display: 'grid', gap: 12, maxWidth: 680 }}>
        <h2>Catálogo de habilidades</h2>
        <form onSubmit={agregarHabilidad} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            className="input"
            style={{ flex: 1, minWidth: 220 }}
            placeholder="Nueva habilidad (ej. Python, Kubernetes...)"
            value={nuevaHabilidad}
            onChange={(e) => setNuevaHabilidad(e.target.value)}
          />
          <button className="btn" disabled={procesando || !nuevaHabilidad.trim()}>
            Agregar habilidad
          </button>
        </form>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {habilidades.map((h) => (
            <span key={h.id} className="badge">{h.nombre}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
