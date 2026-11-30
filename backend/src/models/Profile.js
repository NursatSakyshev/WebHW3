const { DataTypes } = require('sequelize');

function optionalString(field, max) {
  return {
    type: max ? DataTypes.STRING(max) : DataTypes.TEXT,
    allowNull: true,
    validate: {
      isString(value) {
        if (value != null && typeof value !== 'string') {
          throw new Error(`${field} must be a string`);
        }
      },
      ...(max && { len: { args: [0, max], msg: `${field} must be at most ${max} characters` } }),
    },
  };
}

module.exports = (sequelize) => sequelize.define('Profile', {
  bio: optionalString('bio'),
  position: optionalString('position', 100),
  location: optionalString('location', 100),
}, {
  tableName: 'profiles',
});
