import { useEffect, useState } from 'react';
import {
  actualizarMiPerfil,
  actualizarMisHabilidades,
  obtenerMiPerfil,
} from '../../api/estudiantes';
import { listarHabilidades } from '../../api/retos';
import { mensajeError } from '../../api/client';
import type { PerfilEstudiante } from '../../types/plataforma';
import type { Habilidad } from '../../types/retos';

export default function MiPerfilPage() {
  const [perfil, setPerfil] = useState<PerfilEstudiante | null>(null);
  const [catalogo, setCatalogo] = useState<Habilidad[]>([]);
  const [carrera, setCarrera] = useState('');
  const [disponibilidadHoras, setDisponibilidadHoras] = useState(20);
  const [experiencia, setExperiencia] = useState('');
  const [seleccionadas, setSeleccionadas] = useState<{ habilidadId: string; nivel: number }[]>([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  useEffect(() => {
    const cargar = async () => {
      try {
        const [p, habs] = await Promise.all([obtenerMiPerfil(), listarHabilidades()]);
        setPerfil(p);
        setCatalogo(habs);
        setCarrera(p.carrera);
        setDisponibilidadHoras(p.disponibilidadHoras);
        setExperiencia(p.experiencia ?? '');
        setSeleccionadas(
          p.habilidades.map((h) => ({ habilidadId: h.habilidadId, nivel: h.nivel }))
        );
      } catch (e) {
        setError(mensajeError(e));
      } finally {
        setCargando(false);
      }
    };
    void cargar();
  }, []);

  const guardarPerfil = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOk('');
    setGuardando(true);
    try {
      const actualizado = await actualizarMiPerfil({
        carrera: carrera.trim(),
        disponibilidadHoras,
        experiencia: experiencia.trim() || undefined,
      });
      setPerfil(actualizado);
      setOk('Perfil actualizado correctamente.');
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  const guardarHabilidades = async () => {
    setError('');
    setOk('');
    setGuardando(true);
    try {
      const actualizado = await actualizarMisHabilidades({ habilidades: seleccionadas });
      setPerfil(actualizado);
      setOk('Habilidades actualizadas correctamente.');
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) return <p>Cargando perfil...</p>;
  if (!perfil) return <p className="err">{error || 'No se pudo cargar el perfil.'}</p>;

  return (
    <section style={{ display: 'grid', gap: 24, maxWidth: 720 }}>
      <div>
        <h1>Mi perfil estudiantil</h1>
        <p>{perfil.nombre} · {perfil.correo} · {perfil.universidad}</p>
      </div>

      {error && <p className="err">{error}</p>}
      {ok && <p style={{ color: '#1B7F79', fontWeight: 600 }}>{ok}</p>}

      <form onSubmit={guardarPerfil} className="card" style={{ display: 'grid', gap: 12 }}>
        <h2>Datos académicos y disponibilidad</h2>

        <label htmlFor="carrera">Carrera</label>
        <input id="carrera" className="input" value={carrera} onChange={(e) => setCarrera(e.target.value)} required />

        <label htmlFor="horas">Disponibilidad semanal (horas)</label>
        <input
          id="horas"
          className="input"
          type="number"
          min={0}
          max={80}
          value={disponibilidadHoras}
          onChange={(e) => setDisponibilidadHoras(Number(e.target.value))}
          required
        />

        <label htmlFor="exp">Experiencia</label>
        <textarea
          id="exp"
          className="input"
          rows={3}
          value={experiencia}
          onChange={(e) => setExperiencia(e.target.value)}
        />

        <button className="btn" disabled={guardando}>
          {guardando ? 'Guardando...' : 'Guardar perfil'}
        </button>
      </form>

      <div className="card" style={{ display: 'grid', gap: 12 }}>
        <h2>Mis habilidades</h2>
        {catalogo.map((h) => {
          const item = seleccionadas.find((s) => s.habilidadId === h.id);
          return (
            <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 200 }}>
                <input
                  type="checkbox"
                  checked={!!item}
                  onChange={(e) => {
                    setSeleccionadas((prev) =>
                      e.target.checked
                        ? [...prev, { habilidadId: h.id, nivel: 3 }]
                        : prev.filter((x) => x.habilidadId !== h.id)
                    );
                  }}
                />
                {h.nombre}
              </label>
              {item && (
                <select
                  className="input"
                  style={{ width: 150 }}
                  value={item.nivel}
                  onChange={(e) => {
                    const nivel = Number(e.target.value);
                    setSeleccionadas((prev) =>
                      prev.map((x) => (x.habilidadId === h.id ? { ...x, nivel } : x))
                    );
                  }}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>Nivel {n}</option>
                  ))}
                </select>
              )}
            </div>
          );
        })}

        <button className="btn" disabled={guardando} onClick={() => void guardarHabilidades()}>
          {guardando ? 'Guardando...' : 'Guardar habilidades'}
        </button>
      </div>
    </section>
  );
}
