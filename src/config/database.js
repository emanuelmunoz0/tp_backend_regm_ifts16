require('dotenv').config();
const path = require('path');
const { Sequelize } = require('sequelize');
const chalk = require('chalk');

const dialect = (process.env.DB_DIALECT || 'sqlite').toLowerCase();
let sequelize;
let storage = null;

if (dialect === 'postgres') {
  sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      dialect: 'postgres',
      logging: false,
      dialectOptions: {
        ssl: process.env.DB_SSL === 'true'
          ? { require: true, rejectUnauthorized: false }
          : false
      }
    }
  );
} else if (dialect === 'sqlite') {
  storage = path.resolve(
    process.cwd(),
    process.env.DB_STORAGE || './database/peritos.db'
  );

  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage,
    logging: false,
    dialectOptions: {
      foreign_keys: true
    }
  });
} else {
  throw new Error(`El dialecto de base de datos no es compatible: ${dialect}`);
}

async function comprobarConexion() {
  try {
    await sequelize.authenticate();
    console.log(chalk.green(`Conexión establecida con ${dialect === 'postgres' ? 'PostgreSQL' : 'SQLite'}.`));
    return true;
  } catch (error) {
    console.log(chalk.red(`Error al conectar con la base de datos: ${error.message}`));
    console.error(error.stack);
    throw error;
  }
}

module.exports = { sequelize, comprobarConexion, dialect, storage };