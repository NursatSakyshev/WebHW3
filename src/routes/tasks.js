const express = require('express');
const { User, Project, Task } = require('../models');
const { STATUSES, PRIORITIES } = require('../models/Task');
const { idParam, validateBody, validateQuery } = require('../middleware/validate');
const { checkReference } = require('../validators/references');
const { validationError, notFound } = require('../validators/common');

const router = express.Router();
const FIELDS = ['title', 'description', 'status', 'priority', 'dueDate', 'assigneeId', 'projectId'];

const relations = [
  { model: Project, as: 'project', attributes: ['id', 'name'] },
  { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
];

router.param('id', idParam);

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

router.patch('/:id', validateBody(FIELDS, { partial: true }), async (req, res) => {
  const task = await Task.findByPk(req.id);
  if (!task) {
    return notFound(res, 'Task');
  }
  const errors = [
    await checkReference(Project, req.body.projectId, 'projectId'),
    await checkReference(User, req.body.assigneeId, 'assigneeId', { nullable: true }),
  ].filter(Boolean);
  if (errors.length > 0) {
    return validationError(res, errors);
  }
  await task.update(req.body, { fields: FIELDS });
  await task.reload({ include: relations });
  res.json(task);
});

router.delete('/:id', async (req, res) => {
  const deleted = await Task.destroy({ where: { id: req.id } });
  if (!deleted) {
    return notFound(res, 'Task');
  }
  res.status(204).end();
});

module.exports = router;
