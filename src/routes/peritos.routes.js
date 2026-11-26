const express = require('express');
const {
  crearPerito,
  listarPeritos,
  obtenerPerito,
  darDeBajaPerito
} = require('../controllers/peritos.controller');

const router = express.Router();

router.post('/', crearPerito);
router.get('/', listarPeritos);
router.get('/:id', obtenerPerito);
router.delete('/:id', darDeBajaPerito);

module.exports = router;