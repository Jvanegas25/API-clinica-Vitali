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
Los datos de ingreso se encuentran en el archivo ".env.example"

Todas las rutas `/api/*` requieren usuario y contraseña (HTTP Basic). Define `API_USER` y `API_PASSWORD` en el entorno antes de iniciar la API; el servidor no arranca si falta alguna. `.env.example` enumera las variables, pero el proyecto no carga archivos `.env` automáticamente.

## Endpoints

| Recurso | Método | Ruta | Descripción |
|---|---|---|---|
| Pacientes | GET | `/api/pacientes` | Listar |
| | GET | `/api/pacientes/:id` | Buscar por id |
| | GET | `/api/pacientes/cedula/:cedula` | Buscar por cédula |
| | POST | `/api/pacientes` | Crear pacientes |
| | PUT | `/api/pacientes/:id` | Actualizar pacientes |
| | DELETE | `/api/pacientes/:id` | Eliminar pacientes |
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


