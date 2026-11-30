const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('Tag', {
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    set(value) {
      this.setDataValue('name', typeof value === 'string' ? value.trim().toLowerCase() : value);
    },
    validate: {
      notNull: { msg: 'name is required' },
      isString(value) {
        if (value != null && typeof value !== 'string') {
          throw new Error('name must be a string');
        }
      },
      notEmpty: { msg: 'name cannot be empty' },
      len: { args: [0, 50], msg: 'name must be at most 50 characters' },
    },
  },
  color: {
    type: DataTypes.STRING(7),
    allowNull: false,
    defaultValue: '#888888',
    validate: {
      notNull: { msg: 'color cannot be null' },
      is: { args: /^#[0-9a-fA-F]{6}$/, msg: 'color must be a hex color like #1a2b3c' },
    },
  },
}, {
  tableName: 'tags',
});
