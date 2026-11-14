const express = require('express');
const { User, Project, Task } = require('../models');
const { STATUSES: PROJECT_STATUSES } = require('../models/Project');
const { STATUSES: TASK_STATUSES, PRIORITIES } = require('../models/Task');
const { idParam, validateBody, validateQuery } = require('../middleware/validate');
const { checkReference } = require('../validators/references');
const { validationError, notFound } = require('../validators/common');

const router = express.Router();
const FIELDS = ['name', 'description', 'status', 'ownerId'];
const TASK_FIELDS = ['title', 'description', 'status', 'priority', 'dueDate', 'assigneeId'];

const ownerInclude = { model: User, as: 'owner', attributes: ['id', 'name', 'email'] };

router.param('id', idParam);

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

router.post('/', validateBody(FIELDS), async (req, res) => {
  if (req.body.ownerId === undefined) {
    return validationError(res, ['ownerId is required']);
  }
  const ownerError = await checkReference(User, req.body.ownerId, 'ownerId');
  if (ownerError) {
    return validationError(res, [ownerError]);
  }
  const project = await Project.create(req.body, { fields: FIELDS });
  res.status(201).location(`/api/projects/${project.id}`).json(project);
});

router.patch('/:id', validateBody(FIELDS, { partial: true }), async (req, res) => {
  const project = await Project.findByPk(req.id);
  if (!project) {
    return notFound(res, 'Project');
  }
  const ownerError = await checkReference(User, req.body.ownerId, 'ownerId');
  if (ownerError) {
    return validationError(res, [ownerError]);
  }
  await project.update(req.body, { fields: FIELDS });
  res.json(project);
});

router.delete('/:id', async (req, res) => {
  const deleted = await Project.destroy({ where: { id: req.id } });
  if (!deleted) {
    return notFound(res, 'Project');
  }
  res.status(204).end();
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
      include: [{ model: User, as: 'assignee', attributes: ['id', 'name'] }],
      order: [['id', 'ASC']],
    }));
  }
);

router.post('/:id/tasks', validateBody(TASK_FIELDS), async (req, res) => {
  const project = await Project.findByPk(req.id, { attributes: ['id'] });
  if (!project) {
    return notFound(res, 'Project');
  }
  const assigneeError = await checkReference(User, req.body.assigneeId, 'assigneeId', { nullable: true });
  if (assigneeError) {
    return validationError(res, [assigneeError]);
  }
  const task = await Task.create(
    { ...req.body, projectId: project.id },
    { fields: [...TASK_FIELDS, 'projectId'] }
  );
  res.status(201).location(`/api/tasks/${task.id}`).json(task);
});

module.exports = router;
