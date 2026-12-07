const crypto = require('crypto');

const usuario = process.env.API_USER;
const clave = process.env.API_PASSWORD;

if (!usuario || !clave) {
  throw new Error('API_USER y API_PASSWORD son obligatorios.');
}

function iguales(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

// Autenticación básica HTTP: usuario y contraseña en el header Authorization
function autenticacionBasica(req, res, next) {
  const header = req.headers.authorization || '';

  if (header.startsWith('Basic ')) {
    const decodificado = Buffer.from(header.slice(6), 'base64').toString('utf8');
    const separador = decodificado.indexOf(':');
    const u = decodificado.slice(0, separador);
    const p = decodificado.slice(separador + 1);
    if (separador !== -1 && iguales(u, usuario) && iguales(p, clave)) return next();
  }
  res.set('WWW-Authenticate', 'Basic realm="Clinica Vitali"');
  res.status(401).json({ error: 'Credenciales inválidas o ausentes' });
}

module.exports = autenticacionBasica;
