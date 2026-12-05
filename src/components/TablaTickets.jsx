// Tabla con los tickets; al hacer clic en una fila se abre el detalle.
import { useNavigate } from 'react-router'
import Insignia from './Insignia.jsx'
import { CATEGORIAS, formatearFecha } from '../utils/textos.js'

export default function TablaTickets({ tickets }) {
  const navegar = useNavigate()

  if (tickets.length === 0) {
    return <p className="texto-suave">No hay tickets para mostrar.</p>
  }

  return (
    <table className="tabla">
      <thead>
        <tr>
          <th>#</th>
          <th>Título</th>
          <th>Categoría</th>
          <th>Prioridad</th>
          <th>Estado</th>
          <th>Solicitante</th>
          <th>Técnico</th>
          <th>Creado</th>
        </tr>
      </thead>
      <tbody>
        {tickets.map((ticket) => (
          <tr key={ticket.id} onClick={() => navegar(`/tickets/${ticket.id}`)}>
            <td>{ticket.id}</td>
            <td>{ticket.titulo}</td>
            <td>{CATEGORIAS[ticket.categoria]}</td>
            <td><Insignia tipo="prioridad" valor={ticket.prioridad} /></td>
            <td><Insignia tipo="estado" valor={ticket.estado} /></td>
            <td>{ticket.solicitante.nombre}</td>
            <td>{ticket.tecnico?.nombre ?? <span className="texto-suave">Sin asignar</span>}</td>
            <td>{formatearFecha(ticket.creado_en)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
