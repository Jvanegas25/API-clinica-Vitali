const store = require('../utils/jsonStore');
const HttpError = require('../utils/httpError');
const v = require('../utils/validar');

const ARCHIVO = 'medicos.json';
const CAMPOS = ['nombre', 'cedula_profesional', 'especialidad', 'telefono', 'correo', 'horario_consulta', 'estado'];
const ESTADOS = ['Activo', 'Inactivo'];

function validar(datos) {
  v.enumerado(datos.estado, ESTADOS, 'estado');
  v.correo(datos.correo, 'correo');
}

const listar = () => store.leer(ARCHIVO);

function obtenerPorId(id) {
  const m = listar().find((x) => x.id === Number(id));
  if (!m) throw new HttpError(404, 'Médico no encontrado');
  return m;
}

function crear(body) {
  v.requeridos(body, CAMPOS);
  const datos = v.soloNoNulos(body, CAMPOS);
  validar(datos);
  const medicos = listar();
  if (medicos.some((m) => m.cedula_profesional === datos.cedula_profesional)) {
    throw new HttpError(409, 'Ya existe un médico con esa cédula profesional');
  }
  const nuevo = { id: store.siguienteId(medicos), ...datos };
  medicos.push(nuevo);
  store.guardar(ARCHIVO, medicos);
  return nuevo;
}

function actualizar(id, body) {
  const medicos = listar();
  const i = medicos.findIndex((x) => x.id === Number(id));
  if (i === -1) throw new HttpError(404, 'Médico no encontrado');
  const cambios = v.soloNoNulos(body, CAMPOS);
  validar(cambios);
  if (
    cambios.cedula_profesional &&
    medicos.some((m) => m.cedula_profesional === cambios.cedula_profesional && m.id !== medicos[i].id)
  ) {
    throw new HttpError(409, 'Ya existe un médico con esa cédula profesional');
  }
  medicos[i] = { ...medicos[i], ...cambios };
  store.guardar(ARCHIVO, medicos);
  return medicos[i];
}

function eliminar(id) {
  const medicos = listar();
  const i = medicos.findIndex((x) => x.id === Number(id));
  if (i === -1) throw new HttpError(404, 'Médico no encontrado');
  const citas = store.leer('citas.json');
  if (citas.some((c) => c.id_medico === medicos[i].id)) {
    throw new HttpError(409, 'No se puede eliminar: el médico tiene citas registradas');
  }
  const [borrado] = medicos.splice(i, 1);
  store.guardar(ARCHIVO, medicos);
  return borrado;
}

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar };
