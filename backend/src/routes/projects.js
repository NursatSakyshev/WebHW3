const express = require('express');
const { User, Project, Task, Tag } = require('../models');
const { STATUSES: PROJECT_STATUSES } = require('../models/Project');
const { STATUSES: TASK_STATUSES, PRIORITIES } = require('../models/Task');
const { idParam, validateBody, validateQuery } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { notFound, forbidden } = require('../validators/common');

const router = express.Router();
const FIELDS = ['name', 'description', 'status'];
const DEFAULTS = { description: null, status: 'active' };

const ownerInclude = { model: User, as: 'owner', attributes: ['id', 'name', 'username'] };

router.param('id', idParam);

async function loadOwnedProject(req, res) {
  const project = await Project.findByPk(req.id);
  if (!project) {
    notFound(res, 'Project');
    return null;
  }
  if (project.ownerId !== req.user.id) {
    forbidden(res, 'Only the project owner can change this project');
    return null;
  }
  return project;
}

router.get('/', validateQuery({ status: PROJECT_STATUSES, ownerId: 'id' }), async (req, res) => {
  res.json(await Project.findAll({
    where: req.filters,
    include: [ownerInclude],
    order: [['id', 'ASC']],
  }));
});

router.get('/:id', async (req, res) => {
  const project = await Project.findByPk(req.id, {
    include: [
      ownerInclude,
      { model: Task, as: 'tasks', attributes: ['id', 'title', 'status', 'priority', 'dueDate', 'assigneeId'] },
    ],
    order: [[{ model: Task, as: 'tasks' }, 'id', 'ASC']],
  });
  if (!project) {
    return notFound(res, 'Project');
  }
  res.json(project);
});

router.get(
  '/:id/tasks',
  validateQuery({ status: TASK_STATUSES, priority: PRIORITIES }),
  async (req, res) => {
    const project = await Project.findByPk(req.id, { attributes: ['id'] });
    if (!project) {
      return notFound(res, 'Project');
    }
    res.json(await Task.findAll({
      where: { ...req.filters, projectId: project.id },
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'username'] },
        { model: Tag, as: 'tags', attributes: ['id', 'name', 'color'], through: { attributes: [] } },
      ],
      order: [['id', 'ASC']],
    }));
  }
);

router.post('/', requireAuth, validateBody(FIELDS, { required: ['name'] }), async (req, res) => {
  const project = await Project.create(
    { ...req.body, ownerId: req.user.id },
    { fields: [...FIELDS, 'ownerId'] }
  );
  res.status(201).location(`/api/projects/${project.id}`).json(project);
});

router.put('/:id', requireAuth, validateBody(FIELDS, { required: ['name'] }), async (req, res) => {
  const project = await loadOwnedProject(req, res);
  if (!project) {
    return;
  }
  await project.update({ ...DEFAULTS, ...req.body }, { fields: FIELDS });
  res.json(project);
});

router.patch('/:id', requireAuth, validateBody(FIELDS, { partial: true }), async (req, res) => {
  const project = await loadOwnedProject(req, res);
  if (!project) {
    return;
  }
  await project.update(req.body, { fields: FIELDS });
  res.json(project);
});

router.delete('/:id', requireAuth, async (req, res) => {
  const project = await loadOwnedProject(req, res);
  if (!project) {
    return;
  }
  await project.destroy();
  res.status(204).end();
});

module.exports = router;
