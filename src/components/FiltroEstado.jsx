// Lista desplegable para filtrar los tickets por estado.
import { ESTADOS } from '../utils/textos.js'

export default function FiltroEstado({ valor, alCambiar }) {
  return (
    <label className="filtro">
      Estado
      <select value={valor} onChange={(e) => alCambiar(e.target.value)}>
        <option value="">Todos</option>
        {Object.entries(ESTADOS).map(([clave, texto]) => (
          <option key={clave} value={clave}>
            {texto}
          </option>
        ))}
      </select>
    </label>
  )
}
