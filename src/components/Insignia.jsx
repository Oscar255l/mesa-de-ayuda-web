// Etiqueta de color para el estado o la prioridad de un ticket.
import { ESTADOS, PRIORIDADES } from '../utils/textos.js'

export default function Insignia({ tipo, valor }) {
  const texto = tipo === 'estado' ? ESTADOS[valor] : PRIORIDADES[valor]
  // La clase de CSS depende del valor: insignia-abierto, insignia-alta, etc.
  return <span className={`insignia insignia-${valor}`}>{texto}</span>
}
