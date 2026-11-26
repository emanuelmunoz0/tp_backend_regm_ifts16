const { sequelize } = require('../config/database');
const Role = require('./Role')(sequelize);
const User = require('./User')(sequelize);

Role.hasMany(User, {
  foreignKey: 'role_id',
  as: 'usuarios',
  onUpdate: 'CASCADE',
  onDelete: 'RESTRICT'
});

User.belongsTo(Role, {
  foreignKey: 'role_id',
  as: 'rol',
  onUpdate: 'CASCADE',
  onDelete: 'RESTRICT'
});

module.exports = { sequelize, Role, User };