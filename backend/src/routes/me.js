const express = require('express');
const bcrypt = require('bcryptjs');
const { User, Profile, Project } = require('../models');
const { validateBody } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { checkPassword } = require('../validators/password');
const { validationError } = require('../validators/common');

const router = express.Router();
const PROFILE_FIELDS = ['bio', 'position', 'location'];
const PROFILE_DEFAULTS = { bio: null, position: null, location: null };

router.use(requireAuth);

async function loadProfile(user) {
  const [profile] = await Profile.findOrCreate({ where: { userId: user.id } });
  return profile;
}

router.get('/', async (req, res) => {
  const user = await User.findByPk(req.user.id, {
    include: [{ model: Profile, as: 'profile' }],
  });
  res.json(user);
});

router.patch('/username', validateBody(['username'], { required: ['username'] }), async (req, res) => {
  await req.user.update({ username: req.body.username });
  res.json(req.user);
});

router.patch(
  '/password',
  validateBody(['currentPassword', 'newPassword'], { required: ['currentPassword', 'newPassword'] }),
  async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const passwordError = checkPassword(newPassword, 'newPassword');
    if (passwordError) {
      return validationError(res, [passwordError]);
    }
    if (typeof currentPassword !== 'string' || !(await bcrypt.compare(currentPassword, req.user.passwordHash))) {
      return validationError(res, ['currentPassword is incorrect']);
    }
    await req.user.update({ passwordHash: await bcrypt.hash(newPassword, 10) });
    res.json({ message: 'Password updated' });
  }
);

router.delete('/', async (req, res) => {
  const ownedProjects = await Project.count({ where: { ownerId: req.user.id } });
  if (ownedProjects > 0) {
    return res.status(409).json({
      error: `You own ${ownedProjects} project(s). Delete them first.`,
    });
  }
  await req.user.destroy();
  res.status(204).end();
});

router.get('/profile', async (req, res) => {
  res.json(await loadProfile(req.user));
});

router.put('/profile', validateBody(PROFILE_FIELDS), async (req, res) => {
  const profile = await loadProfile(req.user);
  await profile.update({ ...PROFILE_DEFAULTS, ...req.body }, { fields: PROFILE_FIELDS });
  res.json(profile);
});

router.patch('/profile', validateBody(PROFILE_FIELDS, { partial: true }), async (req, res) => {
  const profile = await loadProfile(req.user);
  await profile.update(req.body, { fields: PROFILE_FIELDS });
  res.json(profile);
});

module.exports = router;
