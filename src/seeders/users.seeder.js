const { User, Role } = require('../models');

// Mismos 5 usuarios que trae database/forensics.db (el último está dado de baja
// para mostrar el soft delete).
const USUARIOS_PRUEBA = [
  { username: 'admin_garcia', rol: 'ADMIN', active: true },
  { username: 'perito_lopez', rol: 'FORENSIC_INSPECTOR', active: true },
  { username: 'perito_martinez', rol: 'FORENSIC_INSPECTOR', active: true },
  { username: 'auditor_fernandez', rol: 'AUDITOR', active: true },
  { username: 'perito_baja_demo', rol: 'FORENSIC_INSPECTOR', active: false }
];

// Solo siembra si la tabla esta vacia (no pisa datos existentes).
async function inicializarUsuarios() {
  if ((await User.count()) > 0) return false;

  for (const { username, rol, active } of USUARIOS_PRUEBA) {
    const role = await Role.findOne({ where: { nombre_rol: rol } });
    await User.create({ username, role_id: role.id, active });
  }
  return true;
}

module.exports = { inicializarUsuarios };
