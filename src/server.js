const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const app = require('./app');
const { sequelize, comprobarConexion, dialect, storage } = require('./config/database');
require('./models');
const { inicializarRoles } = require('./seeders/roles.seeder');
const { inicializarUsuarios } = require('./seeders/users.seeder');

const PORT = Number(process.env.PORT) || 3000;

async function iniciarServidor() {
  // El dialecto ya viene normalizado desde config/database.js (misma fuente de verdad)
  if (dialect === 'sqlite') {
    fs.mkdirSync(path.dirname(storage), { recursive: true });
  }

  try {
    await comprobarConexion();
    await sequelize.sync();
    console.log(chalk.green('Modelos Sequelize sincronizados correctamente.'));

    await inicializarRoles();
    console.log(chalk.green('Roles inicializados: ADMIN, FORENSIC_INSPECTOR, AUDITOR.'));

    if (await inicializarUsuarios()) {
      console.log(chalk.green('Usuarios de prueba cargados (base de datos vacía).'));
    }

    app.listen(PORT, () => {
      console.log(chalk.blue(`Servidor ejecutándose en http://localhost:${PORT}`));
      console.log(chalk.blue(`Versión de la API: /api/v1`));
    });
  } catch (error) {
    console.log(chalk.red(`El servidor no pudo iniciarse: ${error.message}`));
    console.error(error.stack);
    process.exit(1);
  }
}

iniciarServidor();