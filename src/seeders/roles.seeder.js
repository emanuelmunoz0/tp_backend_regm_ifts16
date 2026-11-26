const { Role } = require('../models');

async function inicializarRoles() {
  for (const nombre_rol of ['ADMIN', 'FORENSIC_INSPECTOR', 'AUDITOR']) {
    await Role.findOrCreate({
      where: { nombre_rol },
      defaults: { nombre_rol }
    });
  }
}

module.exports = { inicializarRoles };