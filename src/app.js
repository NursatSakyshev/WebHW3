const express = require('express');
const config = require('./config');
const { sequelize } = require('./models');
const usersRouter = require('./routes/users');
const projectsRouter = require('./routes/projects');
const tasksRouter = require('./routes/tasks');
const requestLogger = require('./middleware/requestLogger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandlers');

const app = express();

app.use(requestLogger);
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ name: config.appName, docs: 'See docs/API.md' });
});

app.get('/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

app.use('/api/users', usersRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/tasks', tasksRouter);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
