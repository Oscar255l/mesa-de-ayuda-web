// Formulario para abrir un ticket nuevo.
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Encabezado from '../components/Encabezado.jsx'
import { crearTicket } from '../services/api.js'
import { CATEGORIAS, PRIORIDADES } from '../utils/textos.js'

const VACIO = { titulo: '', descripcion: '', categoria: 'software', prioridad: 'media' }

export default function NuevoTicket() {
  // Un solo estado con todos los campos del formulario
  const [datos, setDatos] = useState(VACIO)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const navegar = useNavigate()

  // Sirve para todos los campos: usa el atributo "name" para saber cuál cambió
  const cambiar = (evento) => {
    const { name, value } = evento.target
    setDatos((anteriores) => ({ ...anteriores, [name]: value }))
  }

  const enviar = async (evento) => {
    evento.preventDefault()
    setError('')
    setEnviando(true)
    try {
      const ticket = await crearTicket(datos)
      navegar(`/tickets/${ticket.id}`) // al crearlo, se abre su detalle
    } catch (err) {
      setError(err.message)
      setEnviando(false)
    }
  }

  return (
    <>
      <Encabezado />
      <main className="contenido">
        <Link to="/tickets" className="volver">← Volver a la lista</Link>
        <form className="tarjeta formulario" onSubmit={enviar}>
          <h1>Nuevo ticket</h1>

          <label>
            Título
            <input name="titulo" value={datos.titulo} onChange={cambiar} minLength={3} maxLength={150} required />
          </label>

          <label>
            Descripción
            <textarea name="descripcion" value={datos.descripcion} onChange={cambiar} rows={5} required />
          </label>

          <div className="fila">
            <label>
              Categoría
              <select name="categoria" value={datos.categoria} onChange={cambiar}>
                {Object.entries(CATEGORIAS).map(([clave, texto]) => (
                  <option key={clave} value={clave}>{texto}</option>
                ))}
              </select>
            </label>

            <label>
              Prioridad
              <select name="prioridad" value={datos.prioridad} onChange={cambiar}>
                {Object.entries(PRIORIDADES).map(([clave, texto]) => (
                  <option key={clave} value={clave}>{texto}</option>
                ))}
              </select>
            </label>
          </div>

          {error && <p className="error">{error}</p>}

          <button type="submit" disabled={enviando}>
            {enviando ? 'Creando…' : 'Crear ticket'}
          </button>
        </form>
      </main>
    </>
  )
}
