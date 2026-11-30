const express = require('express');
const bcrypt = require('bcryptjs');
const { sequelize, User, Profile } = require('../models');
const { validateBody } = require('../middleware/validate');
const { signToken } = require('../middleware/auth');
const { checkPassword } = require('../validators/password');
const { validationError } = require('../validators/common');

const router = express.Router();
const SIGNUP_FIELDS = ['name', 'username', 'email', 'password'];
const LOGIN_FIELDS = ['username', 'password'];

router.post('/signup', validateBody(SIGNUP_FIELDS, { required: SIGNUP_FIELDS }), async (req, res) => {
  const passwordError = checkPassword(req.body.password);
  if (passwordError) {
    return validationError(res, [passwordError]);
  }
  const { name, username, email, password } = req.body;
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await sequelize.transaction(async (transaction) => {
    const created = await User.create({ name, username, email, passwordHash }, { transaction });
    await Profile.create({ userId: created.id }, { transaction });
    return created;
  });
  res.status(201).json({ token: signToken(user), user });
});

router.post('/login', validateBody(LOGIN_FIELDS, { required: LOGIN_FIELDS }), async (req, res) => {
  const { username, password } = req.body;
  const user = typeof username === 'string'
    ? await User.findOne({ where: { username: username.trim().toLowerCase() } })
    : null;
  if (!user || typeof password !== 'string' || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }
  res.json({ token: signToken(user), user });
});

module.exports = router;
