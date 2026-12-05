// Detalle de un ticket: datos, comentarios, historial y, para el técnico
// o el admin, el panel para asignarse el ticket y cambiar estado o prioridad.
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import Encabezado from '../components/Encabezado.jsx'
import Insignia from '../components/Insignia.jsx'
import {
  actualizarTicket,
  comentarTicket,
  obtenerHistorial,
  obtenerMiPerfil,
  obtenerTicket,
} from '../services/api.js'
import { ACCIONES, CATEGORIAS, ESTADOS, PRIORIDADES, formatearFecha } from '../utils/textos.js'

// "en_progreso" -> "En progreso", "alta" -> "Alta"
const valorLegible = (valor) => ESTADOS[valor] ?? PRIORIDADES[valor] ?? valor

export default function DetalleTicket() {
  const { id } = useParams() // el número que viene en la dirección /tickets/:id
  const [ticket, setTicket] = useState(null)
  const [historial, setHistorial] = useState([])
  const [usuario, setUsuario] = useState(null)
  const [error, setError] = useState('')

  // Pide el ticket y su historial a la vez; se reutiliza después de cada cambio
  const cargar = useCallback(
    () =>
      Promise.all([obtenerTicket(id), obtenerHistorial(id)])
        .then(([datosTicket, datosHistorial]) => {
          setTicket(datosTicket)
          setHistorial(datosHistorial)
        })
        .catch((err) => setError(err.message)),
    [id],
  )

  useEffect(() => {
    obtenerMiPerfil().then(setUsuario).catch(() => {})
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  // La API solo devuelve el id de quien comenta: se traduce a un nombre conocido
  const nombreDe = (usuarioId) => {
    if (usuarioId === usuario?.id) return 'Tú'
    if (usuarioId === ticket.solicitante.id) return ticket.solicitante.nombre
    if (usuarioId === ticket.tecnico?.id) return ticket.tecnico.nombre
    return `Usuario #${usuarioId}`
  }

  if (error && !ticket) {
    return (
      <>
        <Encabezado />
        <main className="contenido">
          <Link to="/tickets" className="volver">← Volver a la lista</Link>
          <p className="error">{error}</p>
        </main>
      </>
    )
  }

  if (!ticket || !usuario) {
    return (
      <>
        <Encabezado />
        <main className="contenido">
          <p className="texto-suave">Cargando…</p>
        </main>
      </>
    )
  }

  const esTecnicoOAdmin = usuario.rol === 'tecnico' || usuario.rol === 'admin'

  return (
    <>
      <Encabezado />
      <main className="contenido">
        <Link to="/tickets" className="volver">← Volver a la lista</Link>

        <section className="tarjeta">
          <div className="barra-titulo">
            <h1>#{ticket.id} {ticket.titulo}</h1>
            <Insignia tipo="estado" valor={ticket.estado} />
          </div>
          <p className="descripcion">{ticket.descripcion}</p>
          <dl className="datos">
            <dt>Categoría</dt>
            <dd>{CATEGORIAS[ticket.categoria]}</dd>
            <dt>Prioridad</dt>
            <dd><Insignia tipo="prioridad" valor={ticket.prioridad} /></dd>
            <dt>Solicitante</dt>
            <dd>{ticket.solicitante.nombre}</dd>
            <dt>Técnico</dt>
            <dd>{ticket.tecnico?.nombre ?? 'Sin asignar'}</dd>
            <dt>Creado</dt>
            <dd>{formatearFecha(ticket.creado_en)}</dd>
            {ticket.cerrado_en && (
              <>
                <dt>Cerrado</dt>
                <dd>{formatearFecha(ticket.cerrado_en)}</dd>
              </>
            )}
          </dl>
        </section>

        {esTecnicoOAdmin && <PanelTecnico ticket={ticket} usuario={usuario} alActualizar={cargar} />}

        <Comentarios ticket={ticket} nombreDe={nombreDe} alComentar={cargar} />

        <section className="tarjeta">
          <h2>Historial</h2>
          <ul className="historial">
            {historial.map((evento) => (
              <li key={evento.id}>
                <span className="texto-suave">{formatearFecha(evento.fecha)}</span> · {nombreDe(evento.usuario_id)}:{' '}
                {ACCIONES[evento.accion] ?? evento.accion}
                {evento.valor_nuevo && evento.accion !== 'asignacion' && (
                  <> ({evento.valor_anterior ? `${valorLegible(evento.valor_anterior)} → ` : ''}{valorLegible(evento.valor_nuevo)})</>
                )}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  )
}

// Panel para el técnico o el admin: asignarse el ticket y cambiar estado o prioridad
function PanelTecnico({ ticket, usuario, alActualizar }) {
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  const cerrado = ticket.estado === 'cerrado'
  // Un técnico no puede tocar un ticket que ya tiene otro técnico (la API también lo impide)
  const asignadoAOtro = usuario.rol === 'tecnico' && ticket.tecnico && ticket.tecnico.id !== usuario.id

  const guardar = async (cambios) => {
    setError('')
    setGuardando(true)
    try {
      await actualizarTicket(ticket.id, cambios)
      await alActualizar()
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  if (cerrado) {
    return (
      <section className="tarjeta">
        <h2>Atender</h2>
        <p className="texto-suave">El ticket está cerrado y ya no se puede cambiar.</p>
      </section>
    )
  }

  if (asignadoAOtro) {
    return (
      <section className="tarjeta">
        <h2>Atender</h2>
        <p className="texto-suave">Este ticket lo atiende {ticket.tecnico.nombre}.</p>
      </section>
    )
  }

  return (
    <section className="tarjeta">
      <h2>Atender</h2>
      <div className="fila">
        {!ticket.tecnico && (
          <button disabled={guardando} onClick={() => guardar({ tecnico_id: usuario.id, estado: 'en_progreso' })}>
            Asignarme el ticket
          </button>
        )}
        <label>
          Estado
          <select value={ticket.estado} disabled={guardando} onChange={(e) => guardar({ estado: e.target.value })}>
            {Object.entries(ESTADOS).map(([clave, texto]) => (
              <option key={clave} value={clave}>{texto}</option>
            ))}
          </select>
        </label>
        <label>
          Prioridad
          <select value={ticket.prioridad} disabled={guardando} onChange={(e) => guardar({ prioridad: e.target.value })}>
            {Object.entries(PRIORIDADES).map(([clave, texto]) => (
              <option key={clave} value={clave}>{texto}</option>
            ))}
          </select>
        </label>
      </div>
      {error && <p className="error">{error}</p>}
    </section>
  )
}

// Lista de comentarios y formulario para agregar uno nuevo
function Comentarios({ ticket, nombreDe, alComentar }) {
  const [texto, setTexto] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const enviar = async (evento) => {
    evento.preventDefault()
    setError('')
    setEnviando(true)
    try {
      await comentarTicket(ticket.id, texto)
      setTexto('')
      await alComentar()
    } catch (err) {
      setError(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="tarjeta">
      <h2>Comentarios</h2>
      {ticket.comentarios.length === 0 && <p className="texto-suave">Todavía no hay comentarios.</p>}
      <ul className="comentarios">
        {ticket.comentarios.map((comentario) => (
          <li key={comentario.id}>
            <strong>{nombreDe(comentario.autor_id)}</strong>{' '}
            <span className="texto-suave">{formatearFecha(comentario.creado_en)}</span>
            <p>{comentario.texto}</p>
          </li>
        ))}
      </ul>
      <form className="formulario" onSubmit={enviar}>
        <textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escribe un comentario"
          rows={3}
          maxLength={2000}
          required
        />
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={enviando}>
          {enviando ? 'Enviando…' : 'Comentar'}
        </button>
      </form>
    </section>
  )
}
