const express = require('express');
const { sequelize, User, Project, Task, Tag } = require('../models');
const { STATUSES, PRIORITIES } = require('../models/Task');
const { idParam, validateBody, validateQuery } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { checkReference, checkReferenceList } = require('../validators/references');
const { validationError, notFound, forbidden } = require('../validators/common');

const router = express.Router();
const FIELDS = ['title', 'description', 'status', 'priority', 'dueDate', 'assigneeId', 'projectId'];
const BODY_FIELDS = [...FIELDS, 'tagIds'];
const REQUIRED = ['title', 'projectId'];
const DEFAULTS = {
  description: null,
  status: 'todo',
  priority: 'medium',
  dueDate: null,
  assigneeId: null,
  tagIds: [],
};

const relations = [
  { model: Project, as: 'project', attributes: ['id', 'name', 'ownerId'] },
  { model: User, as: 'assignee', attributes: ['id', 'name', 'username'] },
  { model: Tag, as: 'tags', attributes: ['id', 'name', 'color'], through: { attributes: [] } },
];

router.param('id', idParam);

async function validateTaskBody(req, res) {
  const errors = [
    await checkReference(Project, req.body.projectId, 'projectId'),
    await checkReference(User, req.body.assigneeId, 'assigneeId', { nullable: true }),
    await checkReferenceList(Tag, req.body.tagIds, 'tagIds'),
  ].filter(Boolean);
  if (errors.length > 0) {
    validationError(res, errors);
    return false;
  }
  if (req.body.projectId !== undefined) {
    const project = await Project.findByPk(req.body.projectId, { attributes: ['ownerId'] });
    if (project.ownerId !== req.user.id) {
      forbidden(res, 'You can only add tasks to your own projects');
      return false;
    }
  }
  return true;
}

async function loadOwnedTask(req, res, { assigneeCanChangeStatus = false } = {}) {
  const task = await Task.findByPk(req.id, {
    include: [{ model: Project, as: 'project', attributes: ['ownerId'] }],
  });
  if (!task) {
    notFound(res, 'Task');
    return null;
  }
  const isOwner = task.project.ownerId === req.user.id;
  const isAssignee = task.assigneeId === req.user.id;
  const onlyStatus = assigneeCanChangeStatus
    && Object.keys(req.body).length === 1
    && req.body.status !== undefined;
  if (!isOwner && !(isAssignee && onlyStatus)) {
    forbidden(res, isAssignee
      ? 'Assignee can only change the task status'
      : 'Only the project owner can change this task');
    return null;
  }
  return task;
}

async function saveTask(task, body) {
  await sequelize.transaction(async (transaction) => {
    await task.update(body, { fields: FIELDS, transaction });
    if (body.tagIds !== undefined) {
      await task.setTags([...new Set(body.tagIds)], { transaction });
    }
  });
  return task.reload({ include: relations });
}

router.get(
  '/',
  validateQuery({ status: STATUSES, priority: PRIORITIES, projectId: 'id', assigneeId: 'id' }),
  async (req, res) => {
    res.json(await Task.findAll({
      where: req.filters,
      include: relations,
      order: [['id', 'ASC']],
    }));
  }
);

router.get('/:id', async (req, res) => {
  const task = await Task.findByPk(req.id, { include: relations });
  if (!task) {
    return notFound(res, 'Task');
  }
  res.json(task);
});

router.post('/', requireAuth, validateBody(BODY_FIELDS, { required: REQUIRED }), async (req, res) => {
  if (!(await validateTaskBody(req, res))) {
    return;
  }
  const task = await saveTask(Task.build(), req.body);
  res.status(201).location(`/api/tasks/${task.id}`).json(task);
});

router.put('/:id', requireAuth, validateBody(BODY_FIELDS, { required: REQUIRED }), async (req, res) => {
  const task = await loadOwnedTask(req, res);
  if (!task || !(await validateTaskBody(req, res))) {
    return;
  }
  res.json(await saveTask(task, { ...DEFAULTS, ...req.body }));
});

router.patch('/:id', requireAuth, validateBody(BODY_FIELDS, { partial: true }), async (req, res) => {
  const task = await loadOwnedTask(req, res, { assigneeCanChangeStatus: true });
  if (!task || !(await validateTaskBody(req, res))) {
    return;
  }
  res.json(await saveTask(task, req.body));
});

router.delete('/:id', requireAuth, async (req, res) => {
  const task = await loadOwnedTask(req, res);
  if (!task) {
    return;
  }
  await task.destroy();
  res.status(204).end();
});

module.exports = router;
