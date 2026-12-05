// Lista de tickets con filtro por estado y paginación.
// El solicitante solo ve los suyos; el técnico y el admin ven todos (lo decide la API).
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import Encabezado from '../components/Encabezado.jsx'
import FiltroEstado from '../components/FiltroEstado.jsx'
import TablaTickets from '../components/TablaTickets.jsx'
import { listarTickets, obtenerMiPerfil } from '../services/api.js'

const POR_PAGINA = 20

export default function ListaTickets() {
  // El filtro y la página van en la dirección (?estado=abierto&pagina=2),
  // así se conservan al volver del detalle o al recargar.
  const [parametros, setParametros] = useSearchParams()
  const estado = parametros.get('estado') ?? ''
  const pagina = Number(parametros.get('pagina') ?? 1)

  // Resultado de la última consulta; "consulta" dice a qué filtro y página corresponde
  const consulta = `${estado}|${pagina}`
  const [resultado, setResultado] = useState({ consulta: null, tickets: [], error: '' })
  const [usuario, setUsuario] = useState(null)

  useEffect(() => {
    obtenerMiPerfil().then(setUsuario).catch(() => {})
  }, [])

  // Se vuelve a ejecutar cada vez que cambia el filtro o la página
  useEffect(() => {
    listarTickets({ estado, limite: POR_PAGINA, desplazamiento: (pagina - 1) * POR_PAGINA })
      .then((tickets) => setResultado({ consulta, tickets, error: '' }))
      .catch((err) => setResultado({ consulta, tickets: [], error: err.message }))
  }, [estado, pagina, consulta])

  // Mientras llega la respuesta de la consulta actual, se muestra "Cargando…"
  const cargando = resultado.consulta !== consulta
  const { tickets, error } = resultado

  const cambiarEstado = (nuevoEstado) => {
    setParametros(nuevoEstado ? { estado: nuevoEstado } : {}) // al filtrar se vuelve a la página 1
  }

  const irAPagina = (numero) => {
    setParametros({ ...(estado && { estado }), pagina: numero })
  }

  // El técnico atiende tickets, pero no los abre (la API se lo prohíbe)
  const puedeCrear = usuario && usuario.rol !== 'tecnico'

  return (
    <>
      <Encabezado />
      <main className="contenido">
        <div className="barra-titulo">
          <h1>Tickets</h1>
          {puedeCrear && (
            <Link to="/tickets/nuevo" className="boton">
              Nuevo ticket
            </Link>
          )}
        </div>

        <FiltroEstado valor={estado} alCambiar={cambiarEstado} />

        {error && <p className="error">{error}</p>}
        {cargando ? <p className="texto-suave">Cargando…</p> : <TablaTickets tickets={tickets} />}

        <div className="paginacion">
          <button className="boton-secundario" disabled={pagina === 1} onClick={() => irAPagina(pagina - 1)}>
            Anterior
          </button>
          <span>Página {pagina}</span>
          {/* Si llegaron menos de 20, no hay más páginas */}
          <button
            className="boton-secundario"
            disabled={tickets.length < POR_PAGINA}
            onClick={() => irAPagina(pagina + 1)}
          >
            Siguiente
          </button>
        </div>
      </main>
    </>
  )
}
