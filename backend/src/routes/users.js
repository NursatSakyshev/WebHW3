const express = require('express');
const { User, Profile, Project, Task, Tag } = require('../models');
const { idParam } = require('../middleware/validate');
const { notFound } = require('../validators/common');

const router = express.Router();

router.param('id', idParam);

router.get('/', async (req, res) => {
  res.json(await User.findAll({ order: [['id', 'ASC']] }));
});

router.get('/:id', async (req, res) => {
  const user = await User.findByPk(req.id, {
    include: [
      { model: Profile, as: 'profile' },
      { model: Project, as: 'projects', attributes: ['id', 'name', 'status'] },
    ],
    order: [[{ model: Project, as: 'projects' }, 'id', 'ASC']],
  });
  if (!user) {
    return notFound(res, 'User');
  }
  res.json(user);
});

router.get('/:id/profile', async (req, res) => {
  const profile = await Profile.findOne({ where: { userId: req.id } });
  if (!profile) {
    return notFound(res, 'Profile');
  }
  res.json(profile);
});

router.get('/:id/projects', async (req, res) => {
  const user = await User.findByPk(req.id, { attributes: ['id'] });
  if (!user) {
    return notFound(res, 'User');
  }
  res.json(await Project.findAll({ where: { ownerId: user.id }, order: [['id', 'ASC']] }));
});

router.get('/:id/tasks', async (req, res) => {
  const user = await User.findByPk(req.id, { attributes: ['id'] });
  if (!user) {
    return notFound(res, 'User');
  }
  res.json(await Task.findAll({
    where: { assigneeId: user.id },
    include: [
      { model: Project, as: 'project', attributes: ['id', 'name'] },
      { model: Tag, as: 'tags', attributes: ['id', 'name', 'color'], through: { attributes: [] } },
    ],
    order: [['id', 'ASC']],
  }));
});

module.exports = router;
