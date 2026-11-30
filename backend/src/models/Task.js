const { DataTypes } = require('sequelize');

const STATUSES = ['todo', 'in_progress', 'done'];
const PRIORITIES = ['low', 'medium', 'high'];

module.exports = (sequelize) => sequelize.define('Task', {
  title: {
    type: DataTypes.STRING(200),
    allowNull: false,
    set(value) {
      this.setDataValue('title', typeof value === 'string' ? value.trim() : value);
    },
    validate: {
      notNull: { msg: 'title is required' },
      isString(value) {
        if (value != null && typeof value !== 'string') {
          throw new Error('title must be a string');
        }
      },
      notEmpty: { msg: 'title cannot be empty' },
      len: { args: [0, 200], msg: 'title must be at most 200 characters' },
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
    defaultValue: 'todo',
    validate: {
      notNull: { msg: 'status cannot be null' },
      isIn: { args: [STATUSES], msg: `status must be one of: ${STATUSES.join(', ')}` },
    },
  },
  priority: {
    type: DataTypes.STRING(10),
    allowNull: false,
    defaultValue: 'medium',
    validate: {
      notNull: { msg: 'priority cannot be null' },
      isIn: { args: [PRIORITIES], msg: `priority must be one of: ${PRIORITIES.join(', ')}` },
    },
  },
  dueDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    set(value) {
      this.setDataValue('dueDate', value);
    },
    validate: {
      isValidDate(value) {
        if (value == null) {
          return;
        }
        const date = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
          ? new Date(`${value}T00:00:00Z`)
          : null;
        if (!date || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
          throw new Error('dueDate must be a valid date in YYYY-MM-DD format');
        }
      },
    },
  },
}, {
  tableName: 'tasks',
});

module.exports.STATUSES = STATUSES;
module.exports.PRIORITIES = PRIORITIES;
