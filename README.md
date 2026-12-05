# Mesa de ayuda · Web

Interfaz web en React para la [API de mesa de ayuda](https://github.com/Oscar255l/mesa-de-ayuda-api): se inicia sesión, se abren tickets y el técnico los atiende.

![Demostración](

https://github.com/user-attachments/assets/17eb1847-41d5-4d62-bfd1-c19d26fff351

)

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
