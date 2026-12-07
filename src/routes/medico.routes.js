const router = require('express').Router();
const servicio = require('../services/medico.service');

router.get('/', (req, res) => res.json(servicio.listar()));
router.get('/:id', (req, res) => res.json(servicio.obtenerPorId(req.params.id)));
router.post('/', (req, res) => res.status(201).json(servicio.crear(req.body)));
router.put('/:id', (req, res) => res.json(servicio.actualizar(req.params.id, req.body)));
router.delete('/:id', (req, res) => res.json(servicio.eliminar(req.params.id)));

module.exports = router;
