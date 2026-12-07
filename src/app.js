const express = require('express');
const autenticacion = require('./middleware/auth');

const app = express();
app.use(express.json());

app.get('/', (req, res) => res.json({ servicio: 'API Clínica Vitali', estado: 'activo' }));

app.use('/api', autenticacion);
app.use('/api/pacientes', require('./routes/paciente.routes'));
app.use('/api/medicos', require('./routes/medico.routes'));
app.use('/api/citas', require('./routes/cita.routes'));

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

// Manejo central de errores
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON mal formado' });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Error interno del servidor' : err.message });
});

module.exports = app;
