const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'vitali-'));
process.env.API_USER = 'test-admin';
process.env.API_PASSWORD = 'test-password';
const app = require('../src/app');

let server, base;
const auth = 'Basic ' + Buffer.from(`${process.env.API_USER}:${process.env.API_PASSWORD}`).toString('base64');

async function llamar(metodo, ruta, body, headers = { Authorization: auth }) {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
}

const paciente = {
  nombre: 'Ana Mora', cedula: '1-1111-1111', fecha_nacimiento: '1990-05-12', genero: 'Femenino',
  direccion: 'Alajuela', telefono: '8888-8888', correo: 'ana@mail.com', estado_clinico: 'Estable',
};
const medico = {
  nombre: 'Dr. Luis Rojas', cedula_profesional: 'MED-001', especialidad: 'Cardiología',
  telefono: '2222-2222', correo: 'lrojas@vitali.com', horario_consulta: 'L-V 8:00-16:00', estado: 'Activo',
};

before(() => new Promise((ok) => { server = app.listen(0, () => { base = `http://localhost:${server.address().port}`; ok(); }); }));
after(() => server.close());

test('rechaza peticiones sin credenciales', async () => {
  const r = await llamar('GET', '/api/pacientes', null, {});
  assert.strictEqual(r.status, 401);
});

test('JSON mal formado devuelve 400', async () => {
  const res = await fetch(base + '/api/pacientes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: auth },
    body: '{',
  });
  assert.strictEqual(res.status, 400);
  assert.deepStrictEqual(await res.json(), { error: 'JSON mal formado' });
});

test('CRUD de pacientes y búsqueda por cédula', async () => {
  const c = await llamar('POST', '/api/pacientes', paciente);
  assert.strictEqual(c.status, 201);
  const b = await llamar('GET', '/api/pacientes/cedula/1-1111-1111');
  assert.strictEqual(b.data.nombre, 'Ana Mora');
  const dup = await llamar('POST', '/api/pacientes', paciente);
  assert.strictEqual(dup.status, 409);
});

test('PUT solo modifica los valores no nulos', async () => {
  const r = await llamar('PUT', '/api/pacientes/1', { telefono: '7777-7777', direccion: null, nombre: '' });
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.data.telefono, '7777-7777');
  assert.strictEqual(r.data.direccion, 'Alajuela');
  assert.strictEqual(r.data.nombre, 'Ana Mora');
});

test('POST con campos faltantes devuelve 400', async () => {
  const r = await llamar('POST', '/api/medicos', { nombre: 'Sin datos' });
  assert.strictEqual(r.status, 400);
});

test('CRUD de médicos y citas con validaciones', async () => {
  assert.strictEqual((await llamar('POST', '/api/medicos', medico)).status, 201);
  const cita = { id_paciente: 1, id_medico: 1, fecha: '2026-12-10', hora: '09:00', especialidad: 'Cardiología', estado: 'Pendiente' };
  const c = await llamar('POST', '/api/citas', cita);
  assert.strictEqual(c.status, 201);
  assert.strictEqual((await llamar('POST', '/api/citas', cita)).status, 409);
  assert.strictEqual((await llamar('POST', '/api/citas', { ...cita, id_paciente: 99, hora: '10:00' })).status, 404);
  const u = await llamar('PUT', '/api/citas/1', { estado: 'Confirmada' });
  assert.strictEqual(u.data.estado, 'Confirmada');
  assert.strictEqual(u.data.hora, '09:00');
  assert.strictEqual((await llamar('GET', '/api/citas/1')).status, 200);
  assert.strictEqual((await llamar('DELETE', '/api/citas/1')).status, 200);
  assert.strictEqual((await llamar('GET', '/api/citas/1')).status, 404);
});
