const { sequelize } = require('../db');
const defineUser = require('./User');
const defineProject = require('./Project');
const defineTask = require('./Task');

const User = defineUser(sequelize);
const Project = defineProject(sequelize);
const Task = defineTask(sequelize);

const ownerKey = { name: 'ownerId', allowNull: false };
User.hasMany(Project, { as: 'projects', foreignKey: ownerKey, onDelete: 'RESTRICT' });
Project.belongsTo(User, { as: 'owner', foreignKey: ownerKey, onDelete: 'RESTRICT' });

const projectKey = { name: 'projectId', allowNull: false };
Project.hasMany(Task, { as: 'tasks', foreignKey: projectKey, onDelete: 'CASCADE' });
Task.belongsTo(Project, { as: 'project', foreignKey: projectKey, onDelete: 'CASCADE' });

const assigneeKey = { name: 'assigneeId', allowNull: true };
User.hasMany(Task, { as: 'assignedTasks', foreignKey: assigneeKey, onDelete: 'SET NULL' });
Task.belongsTo(User, { as: 'assignee', foreignKey: assigneeKey, onDelete: 'SET NULL' });

module.exports = { sequelize, User, Project, Task };
