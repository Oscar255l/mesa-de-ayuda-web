// Rutas de la aplicación: qué página se muestra según la dirección.
import { Navigate, Route, Routes } from 'react-router'
import { hayToken } from './services/api.js'
import Login from './pages/Login.jsx'
import ListaTickets from './pages/ListaTickets.jsx'
import NuevoTicket from './pages/NuevoTicket.jsx'
import DetalleTicket from './pages/DetalleTicket.jsx'

// Si no hay sesión, manda al login en lugar de mostrar la página
function RutaPrivada({ children }) {
  return hayToken() ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/tickets" element={<RutaPrivada><ListaTickets /></RutaPrivada>} />
      <Route path="/tickets/nuevo" element={<RutaPrivada><NuevoTicket /></RutaPrivada>} />
      {/* :id es un parámetro: /tickets/7 muestra el ticket 7 */}
      <Route path="/tickets/:id" element={<RutaPrivada><DetalleTicket /></RutaPrivada>} />
      {/* Cualquier otra dirección lleva a la lista (o al login si no hay sesión) */}
      <Route path="*" element={<Navigate to="/tickets" replace />} />
    </Routes>
  )
}
