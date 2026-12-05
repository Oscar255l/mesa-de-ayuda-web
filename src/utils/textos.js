// Textos para mostrar en pantalla los valores que devuelve la API.

export const ESTADOS = {
  abierto: 'Abierto',
  en_progreso: 'En progreso',
  resuelto: 'Resuelto',
  cerrado: 'Cerrado',
}

export const PRIORIDADES = {
  baja: 'Baja',
  media: 'Media',
  alta: 'Alta',
}

export const CATEGORIAS = {
  hardware: 'Hardware',
  software: 'Software',
  red: 'Red',
  accesos: 'Accesos',
}

export const ACCIONES = {
  creado: 'Creó el ticket',
  cambio_estado: 'Cambió el estado',
  cambio_prioridad: 'Cambió la prioridad',
  asignacion: 'Asignó el técnico',
}

// La API manda fechas en formato ISO; aquí se muestran como "5 dic 2026, 10:30"
export function formatearFecha(textoIso) {
  return new Date(textoIso).toLocaleString('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
