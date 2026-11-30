const express = require('express');
const { Tag, Task } = require('../models');
const { idParam, validateBody } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { notFound } = require('../validators/common');

const router = express.Router();
const FIELDS = ['name', 'color'];
const DEFAULTS = { color: '#888888' };

router.param('id', idParam);

async function loadTag(req, res) {
  const tag = await Tag.findByPk(req.id);
  if (!tag) {
    notFound(res, 'Tag');
  }
  return tag;
}

router.get('/', async (req, res) => {
  res.json(await Tag.findAll({ order: [['name', 'ASC']] }));
});

router.get('/:id', async (req, res) => {
  const tag = await Tag.findByPk(req.id, {
    include: [{ model: Task, as: 'tasks', attributes: ['id', 'title', 'status', 'projectId'], through: { attributes: [] } }],
    order: [[{ model: Task, as: 'tasks' }, 'id', 'ASC']],
  });
  if (!tag) {
    return notFound(res, 'Tag');
  }
  res.json(tag);
});

router.post('/', requireAuth, validateBody(FIELDS, { required: ['name'] }), async (req, res) => {
  const tag = await Tag.create(req.body, { fields: FIELDS });
  res.status(201).location(`/api/tags/${tag.id}`).json(tag);
});

router.put('/:id', requireAuth, validateBody(FIELDS, { required: ['name'] }), async (req, res) => {
  const tag = await loadTag(req, res);
  if (!tag) {
    return;
  }
  await tag.update({ ...DEFAULTS, ...req.body }, { fields: FIELDS });
  res.json(tag);
});

router.patch('/:id', requireAuth, validateBody(FIELDS, { partial: true }), async (req, res) => {
  const tag = await loadTag(req, res);
  if (!tag) {
    return;
  }
  await tag.update(req.body, { fields: FIELDS });
  res.json(tag);
});

router.delete('/:id', requireAuth, async (req, res) => {
  const tag = await loadTag(req, res);
  if (!tag) {
    return;
  }
  await tag.destroy();
  res.status(204).end();
});

module.exports = router;
