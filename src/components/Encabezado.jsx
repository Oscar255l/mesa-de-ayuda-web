// Barra superior: nombre de la app, usuario conectado y botón de salir.
import { useNavigate } from 'react-router'
import { cerrarSesion } from '../services/api.js'

export default function Encabezado({ usuario }) {
  const navegar = useNavigate()

  const salir = () => {
    cerrarSesion()
    navegar('/login')
  }

  return (
    <header className="encabezado">
      <strong>Mesa de ayuda</strong>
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
