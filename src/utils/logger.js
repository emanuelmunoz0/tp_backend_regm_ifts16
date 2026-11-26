const chalk = require('chalk');

function registrarPeritoCreado(perito) {
  console.log(chalk.cyan(
    `[NUEVO PERITO] ID: ${perito.id} | Usuario: ${perito.username} | Rol: ${perito.rol.nombre_rol} | Estado: ACTIVO | Creado: ${perito.created_at}`
  ));
}

function registrarErrorValidacion(mensaje, campo) {
  const detalle = campo ? `Campo: ${campo} | ` : '';
  console.log(chalk.yellow(`[ERROR DE VALIDACIÓN] ${detalle}${mensaje}`));
}

function registrarErrorCritico(error) {
  const fecha = new Date().toISOString();
  console.log(chalk.red(`[ERROR CRÍTICO] ${error.message} | Fecha y hora: ${fecha}`));
  console.error(chalk.red(error.stack || 'Sin stack trace disponible.'));
}

module.exports = {
  registrarPeritoCreado,
  registrarErrorValidacion,
  registrarErrorCritico
};
