const { DataTypes } = require('sequelize');

const STATUSES = ['active', 'archived'];

module.exports = (sequelize) => sequelize.define('Project', {
  name: {
    type: DataTypes.STRING(120),
    allowNull: false,
    set(value) {
      this.setDataValue('name', typeof value === 'string' ? value.trim() : value);
    },
    validate: {
      notNull: { msg: 'name is required' },
      isString(value) {
        if (value != null && typeof value !== 'string') {
          throw new Error('name must be a string');
        }
      },
      notEmpty: { msg: 'name cannot be empty' },
      len: { args: [0, 120], msg: 'name must be at most 120 characters' },
    },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      isString(value) {
        if (value != null && typeof value !== 'string') {
          throw new Error('description must be a string');
        }
      },
    },
  },
  status: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'active',
    validate: {
      notNull: { msg: 'status cannot be null' },
      isIn: { args: [STATUSES], msg: `status must be one of: ${STATUSES.join(', ')}` },
    },
  },
}, {
  tableName: 'projects',
});

module.exports.STATUSES = STATUSES;
