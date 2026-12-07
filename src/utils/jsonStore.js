const fs = require('fs');
const path = require('path');

// En los tests se puede cambiar la carpeta con DATA_DIR
const dir = () => process.env.DATA_DIR || path.join(__dirname, '..', '..', 'data');
const ruta = (archivo) => path.join(dir(), archivo);

function leer(archivo) {
  const r = ruta(archivo);
  if (!fs.existsSync(r)) return [];
  const contenido = fs.readFileSync(r, 'utf8');
  return contenido.trim() ? JSON.parse(contenido) : [];
}

function guardar(archivo, datos) {
  fs.mkdirSync(dir(), { recursive: true });
  fs.writeFileSync(ruta(archivo), JSON.stringify(datos, null, 2));
}

function siguienteId(lista) {
  return lista.length ? Math.max(...lista.map((x) => x.id)) + 1 : 1;
}

module.exports = { leer, guardar, siguienteId };
