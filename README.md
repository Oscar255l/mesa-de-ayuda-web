# Mesa de ayuda · Web

Interfaz web en React para la [API de mesa de ayuda](https://github.com/Oscar255l/mesa-de-ayuda-api): se inicia sesión, se abren tickets y el técnico los atiende.

https://github.com/user-attachments/assets/17eb1847-41d5-4d62-bfd1-c19d26fff351

## Qué hace

- **Login** con correo y contraseña. El token JWT se guarda en el navegador y, si vence, la web vuelve al login.
- **Lista de tickets** con filtro por estado y paginación. El solicitante solo ve los suyos; el técnico y el admin ven todos.
- **Nuevo ticket** con título, descripción, categoría y prioridad.
- **Detalle** con comentarios e historial de cambios. El técnico puede asignarse el ticket y cambiar su estado y prioridad.

Los permisos los decide la API; la web solo oculta lo que cada rol no puede hacer.

## Tecnologías

JavaScript, React 19, Vite, React Router, `fetch` hacia la API, nginx y Docker. GitHub Actions revisa el código (oxlint), compila y audita las dependencias en cada push.

## Estructura

```
src/
├── main.jsx                 # punto de entrada
├── App.jsx                  # rutas
├── services/api.js          # llamadas a la API y manejo del token
├── utils/textos.js          # textos para estados, prioridades y fechas
├── pages/
│   ├── Login.jsx
│   ├── ListaTickets.jsx
│   ├── NuevoTicket.jsx
│   └── DetalleTicket.jsx
└── components/
    ├── Encabezado.jsx
    ├── FiltroEstado.jsx
    ├── Insignia.jsx
    └── TablaTickets.jsx
```

## Cómo correrlo

### Todo con Docker (API, base de datos y web)

Clona los dos repositorios en la misma carpeta:

```
git clone https://github.com/Oscar255l/mesa-de-ayuda-api.git
git clone https://github.com/Oscar255l/mesa-de-ayuda-web.git
cd mesa-de-ayuda-api
docker compose up -d --build
```

La web queda en http://localhost:8080 y la API en http://localhost:8000/docs.

### En modo desarrollo

Con la API corriendo en el puerto 8000:

```
npm install
npm run dev
```

Abre http://localhost:5173. Si la API está en otra dirección, copia `.env.example` a `.env` y cambia `VITE_API_URL`.

## Usuarios de prueba

Se crean en la API con `python -m scripts.datos_demo`:

| Rol | Correo |
|---|---|
| Solicitante | ana@ejemplo.com |
| Técnico | tomas@ejemplo.com |
| Admin | admin@ejemplo.com |

Contraseña de los tres: `Demo12345!` (solo para pruebas locales).

## Lo que aprendí

- **React piensa en estados, no en pasos.** En vez de cambiar la página a mano guardo datos con `useState` (el usuario, la lista de tickets, el error) y React vuelve a dibujar la pantalla cuando cambian. `useEffect` lo uso para pedir datos a la API cuando la página aparece o cuando cambia el filtro.
- **Todas las llamadas a la API en un solo archivo.** `services/api.js` agrega el token a cada petición, convierte los errores de FastAPI en mensajes claros y, si el token vence, cierra la sesión y vuelve al login. Las páginas no repiten esa lógica.
- **CORS: el navegador protege al usuario.** La web (puerto 5173) no podía llamar a la API (puerto 8000) hasta que la API dijo explícitamente qué sitios aceptaba. Lo resolví en la API con una lista de orígenes permitidos y dos pruebas: una para la web y otra que confirma que otro sitio queda bloqueado.
- **La interfaz oculta, pero la API decide.** El botón "Nuevo ticket" no aparece para el técnico y el panel "Atender" no aparece para el solicitante, pero la seguridad real sigue en la API: si alguien llama directo al endpoint, igual recibe el error.
- **El login de FastAPI recibe un formulario, no JSON.** El estándar OAuth2 pide `username` y `password` como formulario, así que el correo va en el campo `username`.
- **El filtro en la dirección.** Guardé el estado y la página en la URL (`?estado=abierto&pagina=2`), así el filtro se conserva al volver del detalle, al recargar o al compartir el enlace.
- **Docker en dos etapas.** Una imagen con Node compila la web y otra con nginx solo sirve los archivos ya listos, así la imagen final es pequeña. nginx necesita una regla para que direcciones como `/tickets/7` devuelvan la página y React Router se encargue.
- **Versiones de Node.** Vite 8 no arrancaba con mi Node 20.17 y tuve que actualizar a la versión LTS. Revisar los requisitos antes de instalar ahorra tiempo.
