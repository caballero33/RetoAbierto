import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { registrarEmpresa } from '../../api/auth';
import { mensajeError } from '../../api/client';

const schema = z.object({
  empresaNombre: z.string().min(1, 'El nombre de la empresa es obligatorio').max(150),
  empresaDescripcion: z.string().optional(),
  empresaCorreo: z.string().trim().min(1, 'El correo es obligatorio').email('Correo inválido'),
  adminNombre: z.string().min(1, 'El nombre del administrador es obligatorio').max(100),
  adminCorreo: z.string().trim().min(1, 'El correo es obligatorio').email('Correo inválido'),
  password: z
    .string()
    .min(8, 'Mínimo 8 caracteres')
    .regex(/[A-Z]/, 'Debe incluir al menos una mayúscula')
    .regex(/[0-9]/, 'Debe incluir al menos un número'),
});

type Form = z.infer<typeof schema>;

export default function RegistroEmpresaPage() {
  const [error, setError] = useState('');
  const [registrado, setRegistrado] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({ resolver: zodResolver(schema) });

  const onSubmit = async (d: Form) => {
    setError('');
    try {
      await registrarEmpresa({
        empresaNombre: d.empresaNombre.trim(),
        empresaDescripcion: d.empresaDescripcion?.trim() || undefined,
        empresaCorreo: d.empresaCorreo.trim(),
        adminNombre: d.adminNombre.trim(),
        adminCorreo: d.adminCorreo.trim(),
        password: d.password,
      });
      setRegistrado(true);
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  return (
    <div className="login">
      <div className="hero">
        <div className="brand">Reto<b>Abierto</b></div>
        <h1>Publica retos.<br />Encuentra <em>talento</em>.</h1>
        <p>Registra tu empresa para lanzar retos reales y colaborar con equipos universitarios.</p>
      </div>
      <div className="form">
        {registrado ? (
          <div className="card" style={{ maxWidth: 400, display: 'grid', gap: 12 }}>
            <h2>Empresa registrada</h2>
            <p>Tu cuenta de empresa y administrador ya están activas. Inicia sesión para comenzar.</p>
            <Link to="/login" className="btn" style={{ textAlign: 'center', textDecoration: 'none' }}>
              Ir a iniciar sesión
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} style={{ maxWidth: 400 }}>
            <h2>Registrar empresa</h2>

            <input className="input" placeholder="Nombre de la empresa" {...register('empresaNombre')} />
            {errors.empresaNombre && <span className="err">{errors.empresaNombre.message}</span>}

            <input className="input" placeholder="Correo de la empresa" {...register('empresaCorreo')} />
            {errors.empresaCorreo && <span className="err">{errors.empresaCorreo.message}</span>}

            <textarea className="input" rows={2} placeholder="Descripción (opcional)" {...register('empresaDescripcion')} />

            <input className="input" placeholder="Nombre del administrador" {...register('adminNombre')} />
            {errors.adminNombre && <span className="err">{errors.adminNombre.message}</span>}

            <input className="input" placeholder="Correo del administrador" {...register('adminCorreo')} />
            {errors.adminCorreo && <span className="err">{errors.adminCorreo.message}</span>}

            <input className="input" type="password" placeholder="Contraseña (mín. 8, mayúscula y número)" {...register('password')} />
            {errors.password && <span className="err">{errors.password.message}</span>}

            {error && <span className="err">{error}</span>}

            <button className="btn" disabled={isSubmitting}>
              {isSubmitting ? 'Registrando...' : 'Crear cuenta de empresa'}
            </button>

            <small style={{ textAlign: 'center' }}>
              ¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link>
            </small>
          </form>
        )}
      </div>
    </div>
  );
}
