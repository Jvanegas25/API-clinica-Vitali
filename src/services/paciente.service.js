const store = require('../utils/jsonStore');
const HttpError = require('../utils/httpError');
const v = require('../utils/validar');

const ARCHIVO = 'pacientes.json';
const CAMPOS = ['nombre', 'cedula', 'fecha_nacimiento', 'genero', 'direccion', 'telefono', 'correo', 'estado_clinico'];
const GENEROS = ['Masculino', 'Femenino', 'Otro'];

function validar(datos) {
  v.enumerado(datos.genero, GENEROS, 'genero');
  v.fecha(datos.fecha_nacimiento, 'fecha_nacimiento');
  v.correo(datos.correo, 'correo');
}

const listar = () => store.leer(ARCHIVO);

function obtenerPorId(id) {
  const p = listar().find((x) => x.id === Number(id));
  if (!p) throw new HttpError(404, 'Paciente no encontrado');
  return p;
}

function obtenerPorCedula(cedula) {
  const p = listar().find((x) => x.cedula === cedula);
  if (!p) throw new HttpError(404, 'No existe un paciente con esa cédula');
  return p;
}

function crear(body) {
  v.requeridos(body, CAMPOS);
  const datos = v.soloNoNulos(body, CAMPOS);
  validar(datos);
  const pacientes = listar();
  if (pacientes.some((p) => p.cedula === datos.cedula)) {
    throw new HttpError(409, 'Ya existe un paciente con esa cédula');
  }
  const nuevo = {
    id: store.siguienteId(pacientes),
    ...datos,
    fecha_registro: new Date().toISOString().slice(0, 10),
  };
  pacientes.push(nuevo);
  store.guardar(ARCHIVO, pacientes);
  return nuevo;
}

function actualizar(id, body) {
  const pacientes = listar();
  const i = pacientes.findIndex((x) => x.id === Number(id));
  if (i === -1) throw new HttpError(404, 'Paciente no encontrado');
  const cambios = v.soloNoNulos(body, CAMPOS);
  validar(cambios);
  if (cambios.cedula && pacientes.some((p) => p.cedula === cambios.cedula && p.id !== pacientes[i].id)) {
    throw new HttpError(409, 'Ya existe un paciente con esa cédula');
  }
  pacientes[i] = { ...pacientes[i], ...cambios };
  store.guardar(ARCHIVO, pacientes);
  return pacientes[i];
}

function eliminar(id) {
  const pacientes = listar();
  const i = pacientes.findIndex((x) => x.id === Number(id));
  if (i === -1) throw new HttpError(404, 'Paciente no encontrado');
  const citas = store.leer('citas.json');
  if (citas.some((c) => c.id_paciente === pacientes[i].id)) {
    throw new HttpError(409, 'No se puede eliminar: el paciente tiene citas registradas');
  }
  const [borrado] = pacientes.splice(i, 1);
  store.guardar(ARCHIVO, pacientes);
  return borrado;
}

module.exports = { listar, obtenerPorId, obtenerPorCedula, crear, actualizar, eliminar };
