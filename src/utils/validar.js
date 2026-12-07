const HttpError = require('./httpError');

const esVacio = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');

// Verifica que vengan todos los campos requeridos (POST)
function requeridos(body, campos) {
  const faltan = campos.filter((c) => esVacio(body[c]));
  if (faltan.length) throw new HttpError(400, `Faltan campos obligatorios: ${faltan.join(', ')}`);
}

// Deja solo los campos permitidos que no son nulos (PUT)
function soloNoNulos(body, campos) {
  const resultado = {};
  for (const c of campos) {
    if (!esVacio(body[c])) resultado[c] = body[c];
  }
  return resultado;
}

function enumerado(valor, permitidos, nombre) {
  if (valor !== undefined && !permitidos.includes(valor)) {
    throw new HttpError(400, `${nombre} debe ser uno de: ${permitidos.join(' / ')}`);
  }
}

function fecha(valor, nombre) {
  if (valor !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    throw new HttpError(400, `${nombre} debe tener formato AAAA-MM-DD`);
  }
}

function hora(valor, nombre) {
  if (valor !== undefined && !/^([01]\d|2[0-3]):[0-5]\d$/.test(valor)) {
    throw new HttpError(400, `${nombre} debe tener formato HH:MM`);
  }
}

function correo(valor, nombre) {
  if (valor !== undefined && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
    throw new HttpError(400, `${nombre} no es un correo válido`);
  }
}

module.exports = { requeridos, soloNoNulos, enumerado, fecha, hora, correo };
