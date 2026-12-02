import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  cambiarEstadoUniversidad,
  crearUniversidad,
  listarUniversidades,
} from '../../api/admin';
import { mensajeError } from '../../api/client';
import type { Universidad } from '../../types/plataforma';

const schema = z.object({
  nombre: z.string().min(1, 'El nombre es obligatorio').max(150),
  correo: z.string().trim().min(1, 'El correo es obligatorio').email('Correo inválido'),
  adminNombre: z.string().min(1, 'El nombre del administrador es obligatorio').max(100),
  adminCorreo: z.string().trim().min(1, 'El correo del administrador es obligatorio').email('Correo inválido'),
});

type Form = z.infer<typeof schema>;

export default function UniversidadesPage() {
  const [items, setItems] = useState<Universidad[]>([]);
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
  } = useForm<Form>({ resolver: zodResolver(schema) });

  useEffect(() => {
    let activo = true;
    const cargar = async () => {
      try {
        const lista = await listarUniversidades();
        if (activo) setItems(lista);
      } catch (e) {
        if (activo) setError(mensajeError(e));
      } finally {
        if (activo) setCargando(false);
      }
    };
    void cargar();
    return () => { activo = false; };
  }, [tick]);

  const onSubmit = async (d: Form) => {
    setError('');
    setCredencialNueva(null);
    try {
      const res = await crearUniversidad(d);
      setCredencialNueva({ correo: d.adminCorreo, password: res.passwordTemporal });
      reset();
      setTick((t) => t + 1);
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  const toggleEstado = async (u: Universidad) => {
    setError('');
    setProcesandoId(u.id);
    try {
      await cambiarEstadoUniversidad(u.id, !u.activa);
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
        <h1>Gestión de universidades</h1>
        <p>Registra instituciones académicas y administra el estado de sus cuentas.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card" style={{ display: 'grid', gap: 12, maxWidth: 620 }}>
        <h2>Registrar universidad</h2>

        <input className="input" placeholder="Nombre de la universidad" {...register('nombre')} />
        {errors.nombre && <span className="err">{errors.nombre.message}</span>}

        <input className="input" placeholder="Correo institucional" {...register('correo')} />
        {errors.correo && <span className="err">{errors.correo.message}</span>}

        <input className="input" placeholder="Nombre del administrador universitario" {...register('adminNombre')} />
        {errors.adminNombre && <span className="err">{errors.adminNombre.message}</span>}

        <input className="input" placeholder="Correo del administrador universitario" {...register('adminCorreo')} />
        {errors.adminCorreo && <span className="err">{errors.adminCorreo.message}</span>}

        {error && <span className="err">{error}</span>}

        {credencialNueva && (
          <div className="card" style={{ background: '#E6F2F1', borderColor: '#1B7F79' }}>
            <strong>Universidad creada.</strong> Entrega estas credenciales temporales al administrador:
            <div>Correo: <code>{credencialNueva.correo}</code></div>
            <div>Contraseña temporal: <code>{credencialNueva.password}</code></div>
          </div>
        )}

        <button className="btn" disabled={isSubmitting}>
          {isSubmitting ? 'Registrando...' : 'Crear universidad'}
        </button>
      </form>

      <div>
        <h2>Universidades registradas</h2>
        {cargando ? (
          <p>Cargando universidades...</p>
        ) : items.length === 0 ? (
          <div className="card"><p>No hay universidades registradas todavía.</p></div>
        ) : (
          <div className="grid">
            {items.map((u) => (
              <article key={u.id} className="card" style={{ display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge">{u.activa ? 'Activa' : 'Inactiva'}</span>
                </div>
                <h3>{u.nombre}</h3>
                <p>{u.correo}</p>
                <button
                  className="btn gold"
                  disabled={procesandoId === u.id}
                  onClick={() => void toggleEstado(u)}
                >
                  {u.activa ? 'Desactivar' : 'Activar'}
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
