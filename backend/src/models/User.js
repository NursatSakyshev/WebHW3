const { DataTypes } = require('sequelize');

const ROLES = ['admin', 'member'];

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    name: {
      type: DataTypes.STRING(100),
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
        len: { args: [0, 100], msg: 'name must be at most 100 characters' },
      },
    },
    username: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true,
      set(value) {
        this.setDataValue('username', typeof value === 'string' ? value.trim().toLowerCase() : value);
      },
      validate: {
        notNull: { msg: 'username is required' },
        is: {
          args: /^[a-z0-9_]{3,30}$/,
          msg: 'username must be 3-30 characters: letters, digits or underscore',
        },
      },
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      set(value) {
        this.setDataValue('email', typeof value === 'string' ? value.trim().toLowerCase() : value);
      },
      validate: {
        notNull: { msg: 'email is required' },
        isEmail: { msg: 'email must be a valid email address' },
      },
    },
    passwordHash: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    role: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'member',
      validate: {
        notNull: { msg: 'role cannot be null' },
        isIn: { args: [ROLES], msg: `role must be one of: ${ROLES.join(', ')}` },
      },
    },
  }, {
    tableName: 'users',
  });

  User.prototype.toJSON = function toJSON() {
    const values = { ...this.get() };
    delete values.passwordHash;
    return values;
  };

  return User;
};
