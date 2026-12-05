// Pantalla de inicio de sesión: pide correo y contraseña y guarda el token.
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { hayToken, iniciarSesion } from '../services/api.js'

export default function Login() {
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const navegar = useNavigate()

  // Si ya hay sesión, no tiene sentido mostrar el login
  if (hayToken()) return <Navigate to="/tickets" replace />

  const enviar = async (evento) => {
    evento.preventDefault() // evita que el navegador recargue la página
    setError('')
    setCargando(true)
    try {
      await iniciarSesion(correo, contrasena)
      navegar('/tickets')
    } catch (err) {
      // "Failed to fetch" significa que la API no respondió (apagada o CORS)
      setError(err.message === 'Failed to fetch' ? 'No se pudo conectar con la API' : err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="contenedor-login">
      <form className="tarjeta" onSubmit={enviar}>
        <h1>Mesa de ayuda</h1>
        <p className="texto-suave">Inicia sesión para ver tus tickets</p>

        <label>
          Correo
          <input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            autoComplete="username"
            required
          />
        </label>

        <label>
          Contraseña
          <input
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={cargando}>
          {cargando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </main>
  )
}
