const { sequelize } = require('../db');
const defineUser = require('./User');
const defineProfile = require('./Profile');
const defineProject = require('./Project');
const defineTask = require('./Task');
const defineTag = require('./Tag');

const User = defineUser(sequelize);
const Profile = defineProfile(sequelize);
const Project = defineProject(sequelize);
const Task = defineTask(sequelize);
const Tag = defineTag(sequelize);
const TaskTag = sequelize.define('TaskTag', {}, { tableName: 'task_tags', timestamps: false });

const userKey = { name: 'userId', allowNull: false, unique: true };
User.hasOne(Profile, { as: 'profile', foreignKey: userKey, onDelete: 'CASCADE' });
Profile.belongsTo(User, { as: 'user', foreignKey: userKey, onDelete: 'CASCADE' });

const ownerKey = { name: 'ownerId', allowNull: false };
User.hasMany(Project, { as: 'projects', foreignKey: ownerKey, onDelete: 'RESTRICT' });
Project.belongsTo(User, { as: 'owner', foreignKey: ownerKey, onDelete: 'RESTRICT' });

const projectKey = { name: 'projectId', allowNull: false };
Project.hasMany(Task, { as: 'tasks', foreignKey: projectKey, onDelete: 'CASCADE' });
Task.belongsTo(Project, { as: 'project', foreignKey: projectKey, onDelete: 'CASCADE' });

const assigneeKey = { name: 'assigneeId', allowNull: true };
User.hasMany(Task, { as: 'assignedTasks', foreignKey: assigneeKey, onDelete: 'SET NULL' });
Task.belongsTo(User, { as: 'assignee', foreignKey: assigneeKey, onDelete: 'SET NULL' });

Task.belongsToMany(Tag, { through: TaskTag, as: 'tags', foreignKey: 'taskId', otherKey: 'tagId' });
Tag.belongsToMany(Task, { through: TaskTag, as: 'tasks', foreignKey: 'tagId', otherKey: 'taskId' });

module.exports = { sequelize, User, Profile, Project, Task, Tag, TaskTag };
