
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listarRetos } from '../../api/retos';
import { mensajeError } from '../../api/client';
import { useAuth } from '../../auth/useAuth';
import EstadoBadge from '../../components/EstadoBadge';
import type { RetoResumen, RetoEstado } from '../../types/retos';

export default function RetosPage() {
  const { sesion } = useAuth();
  const esAdminEmpresa = sesion?.usuario.rol === 'AdminEmpresa';
  const [retos, setRetos] = useState<RetoResumen[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [estado, setEstado] = useState('');
  const [pagina, setPagina] = useState(1);
  const [total, setTotal] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const tamano = 9;
  const totalPaginas = Math.max(1, Math.ceil(total / tamano));

  useEffect(() => {
    let activo = true;

    const cargarRetos = async () => {
      setCargando(true);
      setError('');

      try {
        const resultado = await listarRetos({
          q: busqueda.trim() || undefined,
          estado: estado || undefined,
          pagina,
          tamano,
        });

        if (activo) {
          setRetos(resultado.items);
          setTotal(resultado.total);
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

    cargarRetos();

    return () => {
      activo = false;
    };
  }, [busqueda, estado, pagina]);

  const cambiarFiltro = (nuevoEstado: string) => {
    setEstado(nuevoEstado);
    setPagina(1);
  };

  return (
    <section>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 16,
        flexWrap: 'wrap',
        marginBottom: 24,
      }}>
        <div>
          <h1>Retos disponibles</h1>
          <p>Explora los retos y encuentra oportunidades para participar.</p>
        </div>

        {esAdminEmpresa && (
          <Link to="/retos/nuevo" className="btn">
            Publicar reto
          </Link>
        )}
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
        }}>
          <div>
            <label htmlFor="busqueda">Buscar reto</label>
            <input
              id="busqueda"
              className="input"
              type="search"
              placeholder="Buscar por título..."
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                setPagina(1);
              }}
            />
          </div>

          <div>
            <label htmlFor="estado">Filtrar por estado</label>
            <select
              id="estado"
              className="input"
              value={estado}
              onChange={(e) => cambiarFiltro(e.target.value)}
            >
              <option value="">Todos los estados</option>
              <option value="Abierto">Abierto</option>
              <option value="EnCurso">En curso</option>
              <option value="Cerrado">Cerrado</option>
              <option value="Borrador">Borrador</option>
              <option value="Cancelado">Cancelado</option>
            </select>
          </div>
        </div>
      </div>

      {cargando && <p>Cargando retos...</p>}

      {!cargando && error && (
        <p className="err">{error}</p>
      )}

      {!cargando && !error && retos.length === 0 && (
        <div className="card">
          <p>No se encontraron retos con los filtros seleccionados.</p>
        </div>
      )}

      {!cargando && !error && retos.length > 0 && (
        <>
          <div className="grid">
            {retos.map((reto) => (
              <article className="card" key={reto.id}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 12,
                }}>
                  <EstadoBadge estado={reto.estado as RetoEstado} />
                </div>

                <h2>{reto.titulo}</h2>
                <p><strong>Empresa:</strong> {reto.empresaNombre}</p>
                <p>
                  <strong>Fecha límite:</strong>{' '}
                  {new Date(reto.fechaLimite).toLocaleDateString('es-HN')}
                </p>
                <p>
                  <strong>Máximo de integrantes:</strong>{' '}
                  {reto.maxIntegrantes}
                </p>

                <Link
                  to={'/retos/' + reto.id}
                  className="btn"
                  style={{
                    display: 'inline-block',
                    textDecoration: 'none',
                    marginTop: 12,
                  }}
                >
                  Ver detalles
                </Link>
              </article>
            ))}
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 16,
            marginTop: 24,
          }}>
            <button
              className="btn"
              disabled={pagina <= 1}
              onClick={() => setPagina((actual) => actual - 1)}
            >
              Anterior
            </button>

            <span>
              Página {pagina} de {totalPaginas}
            </span>

            <button
              className="btn"
              disabled={pagina >= totalPaginas}
              onClick={() => setPagina((actual) => actual + 1)}
            >
              Siguiente
            </button>
          </div>
        </>
      )}
    </section>
  );
}
