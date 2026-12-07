# API Clínica Vitali

API RESTful para gestionar pacientes, médicos y citas médicas. Hecha con Node.js y Express; los datos se guardan en archivos JSON (carpeta `data/`).

## Requisitos
- Node.js 18 o superior

## Instalación y ejecución
```bash
npm install
npm start        # http://localhost:3000
npm test         # pruebas automáticas
```

## Autenticación básica
Todas las rutas `/api/*` requieren usuario y contraseña (HTTP Basic). Define `API_USER` y `API_PASSWORD` en el entorno antes de iniciar la API; el servidor no arranca si falta alguna. `.env.example` enumera las variables, pero el proyecto no carga archivos `.env` automáticamente.

## Endpoints

| Recurso | Método | Ruta | Descripción |
|---|---|---|---|
| Pacientes | GET | `/api/pacientes` | Listar |
| | GET | `/api/pacientes/:id` | Buscar por id |
| | GET | `/api/pacientes/cedula/:cedula` | Buscar por cédula |
| | POST | `/api/pacientes` | Crear |
| | PUT | `/api/pacientes/:id` | Actualizar solo valores no nulos |
| | DELETE | `/api/pacientes/:id` | Eliminar |
| Médicos | GET/POST | `/api/medicos` | Listar / Crear |
| | GET/PUT/DELETE | `/api/medicos/:id` | Buscar / Actualizar / Eliminar |
| Citas | GET/POST | `/api/citas` | Listar / Crear |
| | GET/PUT/DELETE | `/api/citas/:id` | Buscar / Actualizar / Eliminar |

## Reglas de negocio
- En el PUT solo se modifican los campos enviados con valor; los nulos o vacíos se ignoran.
- Cédula de paciente y cédula profesional del médico son únicas (409 si se repiten).
- Una cita requiere paciente y médico existentes, y el médico debe estar activo.
- Un médico no puede tener dos citas no canceladas en la misma fecha y hora.
- No se elimina un paciente o médico que tenga citas.

## Ejemplos (curl)
```bash
curl -u "$API_USER:$API_PASSWORD" -X POST http://localhost:3000/api/pacientes \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Ana Mora","cedula":"1-1111-1111","fecha_nacimiento":"1990-05-12","genero":"Femenino","direccion":"Alajuela","telefono":"8888-8888","correo":"ana@mail.com","estado_clinico":"Estable"}'

curl -u "$API_USER:$API_PASSWORD" http://localhost:3000/api/pacientes/cedula/1-1111-1111

curl -u "$API_USER:$API_PASSWORD" -X PUT http://localhost:3000/api/pacientes/1 \
  -H "Content-Type: application/json" -d '{"telefono":"7777-7777"}'
```

## Estructura
```
src/
  app.js, server.js
  middleware/auth.js
  routes/        (rutas por recurso)
  services/      (lógica de cada modelo)
  utils/         (lectura de JSON, validaciones, errores)
data/            (pacientes.json, medicos.json, citas.json)
tests/api.test.js
```
