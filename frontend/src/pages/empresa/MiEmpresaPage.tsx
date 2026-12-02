import { useEffect, useState } from 'react';
import {
  actualizarMiEmpresa,
  actualizarUsuarioEmpresa,
  crearUsuarioEmpresa,
  listarRoles,
  listarUsuariosEmpresa,
  obtenerMiEmpresa,
} from '../../api/empresa';
import { mensajeError } from '../../api/client';
import { useAuth } from '../../auth/useAuth';
import type { EmpresaDto, RolDto, UsuarioEmpresaDto } from '../../types/plataforma';

export default function MiEmpresaPage() {
  const { sesion } = useAuth();
  const esAdmin = sesion?.usuario.rol === 'AdminEmpresa';

  const [empresa, setEmpresa] = useState<EmpresaDto | null>(null);
  const [usuarios, setUsuarios] = useState<UsuarioEmpresaDto[]>([]);
  const [roles, setRoles] = useState<RolDto[]>([]);

  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [descripcion, setDescripcion] = useState('');

  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoCorreo, setNuevoCorreo] = useState('');
  const [nuevoRolId, setNuevoRolId] = useState('');
  const [credencialNueva, setCredencialNueva] = useState<{ correo: string; password: string } | null>(null);

  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let activo = true;
    const cargar = async () => {
      try {
        const emp = await obtenerMiEmpresa();
        if (!activo) return;
        setEmpresa(emp);
        setNombre(emp.nombre);
        setCorreo(emp.correo);
        setDescripcion(emp.descripcion ?? '');
        setError('');

        if (esAdmin) {
          const [us, rls] = await Promise.all([listarUsuariosEmpresa(), listarRoles()]);
          if (!activo) return;
          setUsuarios(us);
          const rolesEmpresa = rls.filter((r) => r.nombre === 'AdminEmpresa' || r.nombre === 'Evaluador');
          setRoles(rolesEmpresa);
          if (rolesEmpresa.length > 0) {
            const evaluador = rolesEmpresa.find((r) => r.nombre === 'Evaluador');
            setNuevoRolId((prev) => prev || (evaluador ?? rolesEmpresa[0]).id);
          }
        }
      } catch (e) {
        if (activo) setError(mensajeError(e));
      } finally {
        if (activo) setCargando(false);
      }
    };
    void cargar();
    return () => { activo = false; };
  }, [esAdmin, tick]);

  const guardarEmpresa = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOk('');
    setProcesando(true);
    try {
      const actualizada = await actualizarMiEmpresa({
        nombre: nombre.trim(),
        correo: correo.trim(),
        descripcion: descripcion.trim() || undefined,
      });
      setEmpresa(actualizada);
      setOk('Datos de la empresa actualizados.');
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setProcesando(false);
    }
  };

  const agregarUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoNombre.trim() || !nuevoCorreo.trim() || !nuevoRolId) return;
    setError('');
    setOk('');
    setCredencialNueva(null);
    setProcesando(true);
    try {
      const res = await crearUsuarioEmpresa({
        nombre: nuevoNombre.trim(),
        correo: nuevoCorreo.trim(),
        rolId: nuevoRolId,
      });
      setCredencialNueva({ correo: nuevoCorreo.trim(), password: res.passwordTemporal });
      setNuevoNombre('');
      setNuevoCorreo('');
      setTick((t) => t + 1);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setProcesando(false);
    }
  };

  const toggleUsuario = async (u: UsuarioEmpresaDto) => {
    setError('');
    setProcesando(true);
    try {
      await actualizarUsuarioEmpresa(u.usuarioId, { activo: !u.activo });
      setTick((t) => t + 1);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setProcesando(false);
    }
  };

  if (cargando) return <p>Cargando empresa...</p>;
  if (!empresa) return <p className="err">{error || 'No se pudo cargar la empresa.'}</p>;

  return (
    <section style={{ display: 'grid', gap: 24, maxWidth: 800 }}>
      <div>
        <h1>Mi empresa</h1>
        <p>Consulta la información de la organización y administra su equipo interno.</p>
      </div>

      {error && <p className="err">{error}</p>}
      {ok && <p style={{ color: '#1B7F79', fontWeight: 600 }}>{ok}</p>}

      {esAdmin ? (
        <form onSubmit={guardarEmpresa} className="card" style={{ display: 'grid', gap: 12 }}>
          <h2>Datos de la empresa</h2>
          <input className="input" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          <input className="input" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
          <textarea className="input" rows={3} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
          <button className="btn" disabled={procesando}>
            {procesando ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </form>
      ) : (
        <div className="card">
          <h2>{empresa.nombre}</h2>
          <p>{empresa.correo}</p>
          {empresa.descripcion && <p>{empresa.descripcion}</p>}
        </div>
      )}

      {esAdmin && (
        <>
          <form onSubmit={agregarUsuario} className="card" style={{ display: 'grid', gap: 12 }}>
            <h2>Invitar usuario a la empresa</h2>
            <input
              className="input"
              placeholder="Nombre completo"
              value={nuevoNombre}
              onChange={(e) => setNuevoNombre(e.target.value)}
              required
            />
            <input
              className="input"
              type="email"
              placeholder="Correo electrónico"
              value={nuevoCorreo}
              onChange={(e) => setNuevoCorreo(e.target.value)}
              required
            />
            <select className="input" value={nuevoRolId} onChange={(e) => setNuevoRolId(e.target.value)} required>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>{r.nombre}</option>
              ))}
            </select>

            {credencialNueva && (
              <div className="card" style={{ background: '#E6F2F1', borderColor: '#1B7F79' }}>
                <strong>Usuario creado.</strong> Credenciales temporales:
                <div>Correo: <code>{credencialNueva.correo}</code></div>
                <div>Contraseña temporal: <code>{credencialNueva.password}</code></div>
              </div>
            )}

            <button className="btn" disabled={procesando}>
              {procesando ? 'Creando...' : 'Agregar usuario'}
            </button>
          </form>

          <div>
            <h2>Usuarios de la empresa</h2>
            <div className="grid">
              {usuarios.map((u) => (
                <article key={u.usuarioId} className="card" style={{ display: 'grid', gap: 8 }}>
                  <div><span className="badge">{u.rol} · {u.activo ? 'Activo' : 'Inactivo'}</span></div>
                  <h3>{u.nombre}</h3>
                  <p>{u.correo}</p>
                  {u.usuarioId !== sesion?.usuario.id && (
                    <button className="btn gold" disabled={procesando} onClick={() => void toggleUsuario(u)}>
                      {u.activo ? 'Desactivar' : 'Activar'}
                    </button>
                  )}
                </article>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
