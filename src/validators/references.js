const { isValidId } = require('./common');

async function checkReference(Model, value, field, { nullable = false } = {}) {
  if (value === undefined) {
    return null;
  }
  if (value === null) {
    return nullable ? null : `${field} cannot be null`;
  }
  if (!isValidId(value)) {
    return `${field} must be a positive integer`;
  }
  if (!(await Model.findByPk(value, { attributes: ['id'] }))) {
    return `${field} ${value} does not exist`;
  }
  return null;
}

module.exports = { checkReference };
