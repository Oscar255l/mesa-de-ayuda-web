// Página principal tras el login. En la semana 2 aquí irá la tabla de tickets;
// por ahora comprueba que el token funciona pidiendo el perfil del usuario.
import { useEffect, useState } from 'react'
import Encabezado from '../components/Encabezado.jsx'
import { obtenerMiPerfil } from '../services/api.js'

export default function ListaTickets() {
  const [usuario, setUsuario] = useState(null)
  const [error, setError] = useState('')

  // Se ejecuta una vez, cuando la página aparece
  useEffect(() => {
    obtenerMiPerfil()
      .then(setUsuario)
      .catch((err) => setError(err.message))
  }, [])

  return (
    <>
      <Encabezado usuario={usuario} />
      <main className="contenido">
        {error && <p className="error">{error}</p>}
        {usuario && (
          <section className="tarjeta">
            <h2>Hola, {usuario.nombre}</h2>
            <p>
              Entraste como <strong>{usuario.rol}</strong> con el correo {usuario.correo}.
            </p>
            <p className="texto-suave">La lista de tickets llega en la semana 2.</p>
          </section>
        )}
      </main>
    </>
  )
}
