# Gestión de Peritos Informáticos

API REST (Express + Sequelize) para registrar, listar, consultar y dar de baja lógica a peritos informáticos. Materia: Programación sobre Redes — IFTS 16.

## Requisitos

- Node.js 18 o superior y npm
- PostgreSQL (solo para producción)

## Instalación y ejecución (SQLite, desarrollo)

```bash
npm install
cp .env.example .env      # en Windows: copy .env.example .env
npm start                 # o: npm run dev
```

La API queda en `http://localhost:3000/api/v1/peritos`.

El repositorio incluye `database/forensics.db` con los 3 roles y usuarios de prueba:

| id | username | rol | activo |
|---|---|---|---|
| 1 | admin_garcia | ADMIN | sí |
| 2 | perito_lopez | FORENSIC_INSPECTOR | sí |
| 3 | perito_martinez | FORENSIC_INSPECTOR | sí |
| 4 | auditor_fernandez | AUDITOR | sí |
| 5 | perito_baja_demo | FORENSIC_INSPECTOR | no (baja lógica) |

Si el archivo se borra, al iniciar se recrean las tablas, los roles y los usuarios de prueba.

## PostgreSQL (producción)

Crear previamente la base `gestion_peritos` en el servidor PostgreSQL (las tablas, roles y usuarios de prueba se crean solos al iniciar).

En `.env` cambiar:

```env
DB_DIALECT=postgres
DB_HOST=localhost
DB_PORT=5432
DB_NAME=gestion_peritos
DB_USER=postgres
DB_PASSWORD=postgres
```

Luego `npm start`. Los modelos y controladores son los mismos; solo cambia `DB_DIALECT`.

## Endpoints

| Método | Ruta | Descripción | Códigos |
|---|---|---|---|
| POST | `/api/v1/peritos` | Registrar perito (`username`, `role_id`) | 201, 400, 409 |
| GET | `/api/v1/peritos` | Listar activos (LEFT JOIN con roles) | 200 |
| GET | `/api/v1/peritos?role=ADMIN` | Filtrar por nombre de rol | 200 |
| GET | `/api/v1/peritos/:id` | Consultar perito activo | 200, 400, 404 |
| DELETE | `/api/v1/peritos/:id` | Baja lógica (`active = false`) | 200, 400, 404 |

Los errores se devuelven como `{ "error": true, "estado": 404, "mensaje": "..." }`.

## Ejemplos

```bash
curl -X POST http://localhost:3000/api/v1/peritos \
  -H "Content-Type: application/json" \
  -d '{"username":"juan_perez","role_id":1}'

curl http://localhost:3000/api/v1/peritos
curl "http://localhost:3000/api/v1/peritos?role=FORENSIC_INSPECTOR"
curl http://localhost:3000/api/v1/peritos/1
curl -X DELETE http://localhost:3000/api/v1/peritos/1
```

## Integridad referencial y Soft Delete

- `users.role_id` es clave foránea a `roles.id` con `ON DELETE RESTRICT ON UPDATE CASCADE`: no se puede borrar un rol que tenga usuarios.
- SQLite corre con `PRAGMA foreign_keys = ON` (lo activa Sequelize).
- La baja usa `active = false`; nunca `destroy()`. Los inactivos no aparecen en listados ni en `GET /:id`.

## Consola (Chalk + Morgan)

- Morgan: método, URL, estado y tiempo de cada petición.
- **Cyan**: nuevo perito registrado (con sus datos).
- **Amarillo**: error de validación (400/409), con el campo fallido.
- **Rojo**: error crítico 500, con fecha y stack trace.

## Estructura

```text
src/
  config/database.js        # conexión dinámica SQLite / PostgreSQL
  models/                   # Role, User y asociaciones
  controllers/peritos.controller.js
  routes/peritos.routes.js
  middlewares/              # errores y 404
  seeders/                  # roles y usuarios de prueba
  utils/logger.js           # Chalk
  app.js / server.js
database/forensics.db
```
