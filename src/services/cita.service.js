const store = require('../utils/jsonStore');
const HttpError = require('../utils/httpError');
const v = require('../utils/validar');
const pacienteService = require('./paciente.service');
const medicoService = require('./medico.service');

const ARCHIVO = 'citas.json';
const CAMPOS = ['id_paciente', 'id_medico', 'fecha', 'hora', 'especialidad', 'estado'];
const ESTADOS = ['Confirmada', 'Cancelada', 'Pendiente'];

function validar(datos) {
  v.enumerado(datos.estado, ESTADOS, 'estado');
  v.fecha(datos.fecha, 'fecha');
  v.hora(datos.hora, 'hora');
}

// El paciente y el médico deben existir, y el médico debe estar activo
function validarRelaciones(cita) {
  pacienteService.obtenerPorId(cita.id_paciente);
  const medico = medicoService.obtenerPorId(cita.id_medico);
  if (medico.estado !== 'Activo') throw new HttpError(409, 'El médico está inactivo');
}

const listar = () => store.leer(ARCHIVO);

// Un médico no puede tener dos citas no canceladas a la misma fecha y hora
function validarDisponibilidad(cita, idIgnorar) {
  const choque = listar().some(
    (c) =>
      c.id !== idIgnorar &&
      c.id_medico === cita.id_medico &&
      c.fecha === cita.fecha &&
      c.hora === cita.hora &&
      c.estado !== 'Cancelada' &&
      cita.estado !== 'Cancelada'
  );
  if (choque) throw new HttpError(409, 'El médico ya tiene una cita en esa fecha y hora');
}

function obtenerPorId(id) {
  const c = listar().find((x) => x.id === Number(id));
  if (!c) throw new HttpError(404, 'Cita no encontrada');
  return c;
}

function crear(body) {
  v.requeridos(body, CAMPOS);
  const datos = v.soloNoNulos(body, CAMPOS);
  datos.id_paciente = Number(datos.id_paciente);
  datos.id_medico = Number(datos.id_medico);
  validar(datos);
  validarRelaciones(datos);
  validarDisponibilidad(datos, null);
  const citas = listar();
  const nueva = { id: store.siguienteId(citas), ...datos };
  citas.push(nueva);
  store.guardar(ARCHIVO, citas);
  return nueva;
}

function actualizar(id, body) {
  const citas = listar();
  const i = citas.findIndex((x) => x.id === Number(id));
  if (i === -1) throw new HttpError(404, 'Cita no encontrada');
  const cambios = v.soloNoNulos(body, CAMPOS);
  if (cambios.id_paciente) cambios.id_paciente = Number(cambios.id_paciente);
  if (cambios.id_medico) cambios.id_medico = Number(cambios.id_medico);
  validar(cambios);
  const resultado = { ...citas[i], ...cambios };
  validarRelaciones(resultado);
  validarDisponibilidad(resultado, citas[i].id);
  citas[i] = resultado;
  store.guardar(ARCHIVO, citas);
  return resultado;
}

function eliminar(id) {
  const citas = listar();
  const i = citas.findIndex((x) => x.id === Number(id));
  if (i === -1) throw new HttpError(404, 'Cita no encontrada');
  const [borrada] = citas.splice(i, 1);
  store.guardar(ARCHIVO, citas);
  return borrada;
}

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar };
