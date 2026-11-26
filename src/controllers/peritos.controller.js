const createError = require('http-errors');
const { User, Role } = require('../models');
const { registrarPeritoCreado } = require('../utils/logger');

// El log amarillo de validación lo emite el middleware de errores
// (campo fallido incluido), para no duplicar mensajes.

function serializarPerito(perito) {
  const datos = perito.toJSON();
  return {
    id: datos.id,
    username: datos.username,
    role_id: datos.role_id,
    nombre_rol: datos.rol ? datos.rol.nombre_rol : null,
    active: datos.active,
    created_at: datos.created_at
  };
}

function validarId(id) {
  const numero = Number(id);
  if (!Number.isInteger(numero) || numero <= 0) {
    throw createError(400, 'El parámetro ID debe ser un número entero positivo', { campo: 'id' });
  }
  return numero;
}

async function crearPerito(req, res, next) {
  try {
    const body = req.body || {};
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const role_id = body.role_id;

    if (!username) {
      throw createError(400, 'El campo username no puede estar vacío', { campo: 'username' });
    }

    if (role_id === undefined || role_id === null || role_id === '') {
      throw createError(400, 'El campo role_id es obligatorio', { campo: 'role_id' });
    }

    const roleIdNumerico = Number(role_id);
    if (typeof role_id === 'boolean' || Array.isArray(role_id) || !Number.isInteger(roleIdNumerico)) {
      throw createError(400, 'El campo role_id debe ser un identificador válido', { campo: 'role_id' });
    }

    const rol = await Role.findByPk(roleIdNumerico);
    if (!rol) {
      throw createError(400, `El role_id ${roleIdNumerico} no existe`, { campo: 'role_id' });
    }

    const existente = await User.findOne({ where: { username } });
    if (existente) {
      throw createError(409, `Ya existe un perito con el username "${username}"`, { campo: 'username' });
    }

    const creado = await User.create({
      username,
      role_id: roleIdNumerico,
      active: true
    });

    await creado.reload({
      include: [{ model: Role, as: 'rol' }]
    });

    registrarPeritoCreado(creado);

    return res.status(201).json({
      mensaje: 'Perito registrado correctamente',
      perito: serializarPerito(creado)
    });
  } catch (error) {
    // Condición de carrera: dos pedidos simultáneos con el mismo username
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(createError(409, 'Ya existe un perito con ese username', { campo: 'username' }));
    }
    return next(error);
  }
}

async function listarPeritos(req, res, next) {
  try {
    const where = { active: true };

    if (typeof req.query.role === 'string' && req.query.role.trim()) {
      where['$rol.nombre_rol$'] = req.query.role.trim().toUpperCase();
    }

    const usuarios = await User.findAll({
      where,
      include: [{ model: Role, as: 'rol', required: false }],
      order: [['id', 'ASC']]
    });

    const peritos = usuarios.map(serializarPerito);

    return res.status(200).json({
      mensaje: 'Listado de peritos obtenido correctamente',
      total: peritos.length,
      peritos
    });
  } catch (error) {
    return next(error);
  }
}

async function obtenerPerito(req, res, next) {
  try {
    const id = validarId(req.params.id);
    const usuario = await User.findOne({
      where: { id, active: true },
      include: [{ model: Role, as: 'rol', required: false }]
    });

    if (!usuario) {
      throw createError(404, 'El perito solicitado no existe o se encuentra dado de baja');
    }

    return res.status(200).json({
      mensaje: 'Perito encontrado correctamente',
      perito: serializarPerito(usuario)
    });
  } catch (error) {
    return next(error);
  }
}

async function darDeBajaPerito(req, res, next) {
  try {
    const id = validarId(req.params.id);
    const usuario = await User.findByPk(id);

    if (!usuario) {
      throw createError(404, 'El perito solicitado no existe');
    }

    // Baja lógica: nunca se borra físicamente
    usuario.active = false;
    await usuario.save();

    return res.status(200).json({
      mensaje: 'Perito dado de baja correctamente',
      perito: {
        id: usuario.id,
        username: usuario.username,
        active: false
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  crearPerito,
  listarPeritos,
  obtenerPerito,
  darDeBajaPerito
};
