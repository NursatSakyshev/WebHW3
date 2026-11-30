const { parseId, isPlainObject, validationError } = require('../validators/common');

function idParam(req, res, next, value) {
  const id = parseId(value);
  if (id === null) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }
  req.id = id;
  next();
}

function validateBody(allowedFields, { partial = false, required = [] } = {}) {
  return (req, res, next) => {
    const body = req.body;
    if (!isPlainObject(body)) {
      return validationError(res, ['request body must be a JSON object (Content-Type: application/json)']);
    }
    const unknown = Object.keys(body).filter((key) => !allowedFields.includes(key));
    if (unknown.length > 0) {
      return validationError(res, unknown.map((key) => `unknown field: ${key}`));
    }
    if (partial && Object.keys(body).length === 0) {
      return validationError(res, [`at least one field must be provided: ${allowedFields.join(', ')}`]);
    }
    const missing = required.filter((key) => body[key] === undefined);
    if (missing.length > 0) {
      return validationError(res, missing.map((key) => `${key} is required`));
    }
    next();
  };
}

function validateQuery(rules) {
  return (req, res, next) => {
    const errors = [];
    const filters = {};
    for (const [param, rule] of Object.entries(rules)) {
      const value = req.query[param];
      if (value === undefined) {
        continue;
      }
      if (rule === 'id') {
        const id = parseId(value);
        if (id === null) {
          errors.push(`${param} must be a positive integer`);
        } else {
          filters[param] = id;
        }
      } else if (rule.includes(value)) {
        filters[param] = value;
      } else {
        errors.push(`${param} must be one of: ${rule.join(', ')}`);
      }
    }
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Invalid query parameters', details: errors });
    }
    req.filters = filters;
    next();
  };
}

module.exports = { idParam, validateBody, validateQuery };
