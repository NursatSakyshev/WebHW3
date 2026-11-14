const express = require('express');
const { User, Project, Task } = require('../models');
const { idParam, validateBody } = require('../middleware/validate');
const { notFound } = require('../validators/common');

const router = express.Router();
const FIELDS = ['name', 'email', 'role'];

router.param('id', idParam);

router.get('/', async (req, res) => {
  res.json(await User.findAll({ order: [['id', 'ASC']] }));
});

router.get('/:id', async (req, res) => {
  const user = await User.findByPk(req.id, {
    include: [{ model: Project, as: 'projects', attributes: ['id', 'name', 'status'] }],
    order: [[{ model: Project, as: 'projects' }, 'id', 'ASC']],
  });
  if (!user) {
    return notFound(res, 'User');
  }
  res.json(user);
});

router.post('/', validateBody(FIELDS), async (req, res) => {
  const user = await User.create(req.body, { fields: FIELDS });
  res.status(201).location(`/api/users/${user.id}`).json(user);
});

router.patch('/:id', validateBody(FIELDS, { partial: true }), async (req, res) => {
  const user = await User.findByPk(req.id);
  if (!user) {
    return notFound(res, 'User');
  }
  await user.update(req.body, { fields: FIELDS });
  res.json(user);
});

router.delete('/:id', async (req, res) => {
  const user = await User.findByPk(req.id);
  if (!user) {
    return notFound(res, 'User');
  }
  const ownedProjects = await Project.count({ where: { ownerId: user.id } });
  if (ownedProjects > 0) {
    return res.status(409).json({
      error: `User owns ${ownedProjects} project(s). Delete them or change their owner first.`,
    });
  }
  await user.destroy();
  res.status(204).end();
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
    include: [{ model: Project, as: 'project', attributes: ['id', 'name'] }],
    order: [['id', 'ASC']],
  }));
});

module.exports = router;
