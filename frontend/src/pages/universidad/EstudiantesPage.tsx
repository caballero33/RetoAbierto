import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  cambiarEstadoEstudiante,
  listarEstudiantes,
  registrarEstudiante,
} from '../../api/estudiantes';
import { mensajeError } from '../../api/client';
import type { EstudianteResumen } from '../../types/plataforma';

const schema = z.object({
  nombre: z.string().min(1, 'El nombre es obligatorio').max(100),
  correo: z.string().trim().min(1, 'El correo es obligatorio').email('Correo inválido'),
  carrera: z.string().min(1, 'La carrera es obligatoria').max(150),
  disponibilidadHoras: z.coerce.number().int().min(0, 'Mínimo 0').max(80, 'Máximo 80 horas'),
  experiencia: z.string().optional(),
});

type FormInput = z.input<typeof schema>;
type FormOutput = z.output<typeof schema>;

export default function EstudiantesPage() {
  const [items, setItems] = useState<EstudianteResumen[]>([]);
  const [q, setQ] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [credencialNueva, setCredencialNueva] = useState<{ correo: string; password: string } | null>(null);
  const [procesandoId, setProcesandoId] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(schema),
    defaultValues: { disponibilidadHoras: 20 },
  });

  useEffect(() => {
    let activo = true;
    const cargar = async () => {
      try {
        const res = await listarEstudiantes({ q: q.trim() || undefined, pagina: 1, tamano: 50 });
        if (activo) {
          setItems(res.items);
          setError('');
        }
      } catch (e) {
        if (activo) setError(mensajeError(e));
      } finally {
        if (activo) setCargando(false);
      }
    };
    void cargar();
    return () => { activo = false; };
  }, [q, tick]);

  const onSubmit = async (d: FormOutput) => {
    setError('');
    setCredencialNueva(null);
    try {
      const res = await registrarEstudiante({
        nombre: d.nombre.trim(),
        correo: d.correo.trim(),
        carrera: d.carrera.trim(),
        disponibilidadHoras: d.disponibilidadHoras,
        experiencia: d.experiencia?.trim() || undefined,
      });
      setCredencialNueva({ correo: d.correo.trim(), password: res.passwordTemporal });
      reset({ disponibilidadHoras: 20 });
      setTick((t) => t + 1);
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  const toggleEstado = async (est: EstudianteResumen) => {
    setError('');
    setProcesandoId(est.id);
    try {
      await cambiarEstadoEstudiante(est.id, !est.activo);
      setTick((t) => t + 1);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setProcesandoId(null);
    }
  };

  return (
    <section style={{ display: 'grid', gap: 24 }}>
      <div>
        <h1>Estudiantes de mi universidad</h1>
        <p>Registra estudiantes y administra su estado de acceso a la plataforma.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card" style={{ display: 'grid', gap: 12, maxWidth: 620 }}>
        <h2>Registrar estudiante</h2>

        <input className="input" placeholder="Nombre completo" {...register('nombre')} />
        {errors.nombre && <span className="err">{errors.nombre.message}</span>}

        <input className="input" placeholder="Correo institucional" {...register('correo')} />
        {errors.correo && <span className="err">{errors.correo.message}</span>}

        <input className="input" placeholder="Carrera (ej. Ingeniería en Sistemas)" {...register('carrera')} />
        {errors.carrera && <span className="err">{errors.carrera.message}</span>}

        <label htmlFor="dispHoras">Disponibilidad semanal (horas)</label>
        <input id="dispHoras" className="input" type="number" min={0} max={80} {...register('disponibilidadHoras')} />
        {errors.disponibilidadHoras && <span className="err">{errors.disponibilidadHoras.message}</span>}

        <textarea className="input" rows={2} placeholder="Experiencia / proyectos previos (opcional)" {...register('experiencia')} />

        {error && <span className="err">{error}</span>}

        {credencialNueva && (
          <div className="card" style={{ background: '#E6F2F1', borderColor: '#1B7F79' }}>
            <strong>Estudiante registrado.</strong> Credenciales temporales:
            <div>Correo: <code>{credencialNueva.correo}</code></div>
            <div>Contraseña temporal: <code>{credencialNueva.password}</code></div>
          </div>
        )}

        <button className="btn" disabled={isSubmitting}>
          {isSubmitting ? 'Registrando...' : 'Registrar estudiante'}
        </button>
      </form>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
          <h2>Listado de estudiantes</h2>
          <input
            className="input"
            style={{ maxWidth: 280 }}
            type="search"
            placeholder="Buscar por nombre, correo o carrera..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        {cargando ? (
          <p>Cargando estudiantes...</p>
        ) : items.length === 0 ? (
          <div className="card"><p>No hay estudiantes registrados.</p></div>
        ) : (
          <div className="grid">
            {items.map((est) => (
              <article key={est.id} className="card" style={{ display: 'grid', gap: 8 }}>
                <div>
                  <span className="badge">{est.activo ? 'Activo' : 'Inactivo'}</span>
                </div>
                <h3>{est.nombre}</h3>
                <p>{est.correo}</p>
                <p><strong>Carrera:</strong> {est.carrera}</p>
                <button
                  className="btn gold"
                  disabled={procesandoId === est.id}
                  onClick={() => void toggleEstado(est)}
                >
                  {est.activo ? 'Desactivar' : 'Activar'}
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
