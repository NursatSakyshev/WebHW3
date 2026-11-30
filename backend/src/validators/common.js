const MAX_ID = 2147483647;

function isValidId(value) {
  return Number.isInteger(value) && value >= 1 && value <= MAX_ID;
}

function parseId(value) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    return null;
  }
  const n = Number(value);
  return isValidId(n) ? n : null;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validationError(res, details) {
  return res.status(400).json({ error: 'Validation failed', details });
}

function notFound(res, entity) {
  return res.status(404).json({ error: `${entity} not found` });
}

function forbidden(res, message) {
  return res.status(403).json({ error: message });
}

module.exports = { isValidId, parseId, isPlainObject, validationError, notFound, forbidden };
