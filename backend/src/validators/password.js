function checkPassword(value, field = 'password') {
  if (typeof value !== 'string') {
    return `${field} must be a string`;
  }
  if (value.length < 8 || value.length > 72) {
    return `${field} must be 8-72 characters`;
  }
  return null;
}

module.exports = { checkPassword };
