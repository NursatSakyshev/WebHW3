const { Op } = require('sequelize');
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

async function checkReferenceList(Model, value, field) {
  if (value === undefined) {
    return null;
  }
  if (!Array.isArray(value) || !value.every(isValidId)) {
    return `${field} must be an array of positive integers`;
  }
  const ids = [...new Set(value)];
  const found = await Model.findAll({ where: { id: { [Op.in]: ids } }, attributes: ['id'] });
  const missing = ids.filter((id) => !found.some((row) => row.id === id));
  return missing.length > 0 ? `${field} contains ids that do not exist: ${missing.join(', ')}` : null;
}

module.exports = { checkReference, checkReferenceList };
