# CRUD Usuarios

API Node.js (Express) + PostgreSQL y frontend HTML/CSS/JS.

## Requisitos

- Node.js 18+
- PostgreSQL (local o en la nube, p. ej. Render)
- Cuenta en [Render](https://render.com) si vas a desplegar allí

### Backend local

```bash
cd backend && npm install
cp .env.example .env   # Windows: copy .env.example .env
# Edita .env con DATABASE_URL
npm run init-db        # primera vez
npm run dev            # http://localhost:3000
```

### Frontend local

```bash
cd frontend && npm install && npm run dev
```

Ajusta `API_BASE_URL` si el backend no está en el puerto 3000.

### Render (resumen)

1. **PostgreSQL** → copia `DATABASE_URL`.
2. **Web Service** → root `backend/`, build `npm install`, start `npm start`, variable `DATABASE_URL` (y `NODE_ENV=production` si quieres ocultar detalles de error en JSON).
3. **Static Site** → root `frontend/`, sin build, publish `/`.
4. Ejecuta el SQL de `schema.sql` en la BD (o `init-db`/`migrate` desde tu PC apuntando a esa URL).

### API

| Método | Ruta | Notas |
|--------|------|--------|
| GET | `/`, `/health` | Estado y prueba de BD |
| GET | `/usuarios`, `/usuarios/:id` | Listar / uno |
| POST | `/usuarios` | Body JSON: `nombre`, `apellido`, `email`, `telefono` (9 dígitos), `edad` opcional |
| PUT | `/usuarios/:id` | Mismo cuerpo; campos omitidos se conservan salvo los enviados |
| DELETE | `/usuarios/:id` | Elimina |
