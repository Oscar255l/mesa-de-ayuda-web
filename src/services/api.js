// Todas las llamadas a la API pasan por aquí, junto con el manejo del token.

const URL_API = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
const CLAVE_TOKEN = 'token'

// ---------- Token ----------
// Se guarda en localStorage para que la sesión siga al recargar la página.
export const guardarToken = (token) => localStorage.setItem(CLAVE_TOKEN, token)
export const obtenerToken = () => localStorage.getItem(CLAVE_TOKEN)
export const borrarToken = () => localStorage.removeItem(CLAVE_TOKEN)
export const hayToken = () => obtenerToken() !== null

// ---------- Función base ----------
// Agrega el token, convierte la respuesta a JSON y lanza un Error con el
// mensaje de la API cuando algo sale mal.
async function pedir(ruta, opciones = {}) {
  const token = obtenerToken()
  const respuesta = await fetch(`${URL_API}${ruta}`, {
    ...opciones,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...opciones.headers,
    },
  })

  // Token vencido o inválido: se cierra la sesión y se vuelve al login
  if (respuesta.status === 401 && token) {
    borrarToken()
    window.location.href = '/login'
  }

  const datos = await respuesta.json().catch(() => null)
  if (!respuesta.ok) {
    throw new Error(mensajeDeError(datos, respuesta.status))
  }
  return datos
}

// FastAPI devuelve "detail" como texto, o como lista cuando falla la validación
function mensajeDeError(datos, estado) {
  const detalle = datos?.detail
  if (typeof detalle === 'string') return detalle
  if (Array.isArray(detalle)) return detalle.map((error) => error.msg).join('. ')
  return `Error ${estado} al llamar a la API`
}

// ---------- Autenticación ----------
// El login de FastAPI (OAuth2) recibe un formulario, no JSON,
// y el campo del correo se llama "username".
export async function iniciarSesion(correo, contrasena) {
  const datos = await pedir('/auth/login', {
    method: 'POST',
    body: new URLSearchParams({ username: correo, password: contrasena }),
  })
  guardarToken(datos.access_token)
}

export function cerrarSesion() {
  borrarToken()
  perfilEnMemoria = null
}

// ---------- Usuarios ----------
// El perfil se pide una sola vez y se reutiliza en todas las páginas
let perfilEnMemoria = null
export function obtenerMiPerfil() {
  perfilEnMemoria ??= pedir('/usuarios/me').catch((error) => {
    perfilEnMemoria = null // si falla, se vuelve a intentar la próxima vez
    throw error
  })
  return perfilEnMemoria
}

// ---------- Tickets ----------
// Llamadas con cuerpo JSON (crear, actualizar, comentar)
const enviarJson = (ruta, metodo, datos) =>
  pedir(ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  })

// filtros: { estado, prioridad, limite, desplazamiento }; los vacíos no se envían
export function listarTickets(filtros = {}) {
  const parametros = new URLSearchParams()
  for (const [clave, valor] of Object.entries(filtros)) {
    if (valor !== undefined && valor !== '') parametros.set(clave, valor)
  }
  return pedir(`/tickets?${parametros}`)
}

export const obtenerTicket = (id) => pedir(`/tickets/${id}`)
export const obtenerHistorial = (id) => pedir(`/tickets/${id}/historial`)
export const crearTicket = (datos) => enviarJson('/tickets', 'POST', datos)
export const actualizarTicket = (id, cambios) => enviarJson(`/tickets/${id}`, 'PATCH', cambios)
export const comentarTicket = (id, texto) => enviarJson(`/tickets/${id}/comentarios`, 'POST', { texto })
