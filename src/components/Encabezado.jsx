// Barra superior: nombre de la app, usuario conectado y botón de salir.
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { cerrarSesion, obtenerMiPerfil } from '../services/api.js'

export default function Encabezado() {
  const [usuario, setUsuario] = useState(null)
  const navegar = useNavigate()

  useEffect(() => {
    obtenerMiPerfil().then(setUsuario).catch(() => {})
  }, [])

  const salir = () => {
    cerrarSesion()
    navegar('/login')
  }

  return (
    <header className="encabezado">
      <Link to="/tickets" className="marca">
        Mesa de ayuda
      </Link>
      <div className="encabezado-usuario">
        {usuario && (
          <span>
            {usuario.nombre} <span className="etiqueta">{usuario.rol}</span>
          </span>
        )}
        <button className="boton-secundario" onClick={salir}>
          Salir
        </button>
      </div>
    </header>
  )
}
