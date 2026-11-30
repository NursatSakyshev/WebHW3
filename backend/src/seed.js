const bcrypt = require('bcryptjs');
const { sequelize, User, Profile, Project, Task, Tag, TaskTag } = require('./models');

const SEED_PASSWORD = 'password123';

const USERS = [
  ['Alice Johnson', 'alice', 'admin', 'Engineering Manager', 'Almaty'],
  ['Bob Smith', 'bob', 'member', 'Backend Developer', 'Astana'],
  ['Chris Lee', 'chris', 'member', 'UI/UX Designer', 'Almaty'],
  ['Dana Kim', 'dana', 'member', 'Frontend Developer', 'Shymkent'],
  ['Erlan Nurlanov', 'erlan', 'member', 'DevOps Engineer', 'Astana'],
  ['Fiona Brown', 'fiona', 'member', 'QA Engineer', 'Karaganda'],
  ['George Miller', 'george', 'member', 'Mobile Developer', 'Almaty'],
  ['Hana Sato', 'hana', 'member', 'Data Analyst', 'Aktobe'],
  ['Ivan Petrov', 'ivan', 'member', 'Product Manager', 'Pavlodar'],
  ['Julia Adams', 'julia', 'admin', 'Tech Lead', 'Almaty'],
];

const PROJECTS = [
  ['Company Website', 'Redesign of the public website', 'active', 0],
  ['Mobile App', 'First version of the iOS and Android app', 'active', 0],
  ['Old CRM Migration', 'Move data from the old CRM', 'archived', 1],
  ['Payment Service', 'Integrate online payments', 'active', 1],
  ['Design System', 'Shared UI components and styles', 'active', 2],
  ['Admin Dashboard', 'Internal dashboard for support team', 'active', 3],
  ['CI/CD Pipeline', 'Automated builds and deployments', 'active', 4],
  ['Test Automation', 'End-to-end tests for main flows', 'active', 5],
  ['Sales Analytics', 'Weekly sales reports', 'archived', 7],
  ['Product Roadmap 2027', 'Plan features for next year', 'active', 9],
];

const TAGS = [
  ['bug', '#d73a4a'],
  ['feature', '#0e8a16'],
  ['frontend', '#1d76db'],
  ['backend', '#5319e7'],
  ['design', '#e99695'],
  ['urgent', '#b60205'],
  ['docs', '#0075ca'],
  ['devops', '#fbca04'],
  ['testing', '#c2e0c6'],
  ['research', '#bfdadc'],
];

const TASKS = [
  ['Create wireframes', 'done', 'high', '2026-10-01', 0, 2, [4, 2]],
  ['Build landing page', 'in_progress', 'high', '2026-12-05', 0, 3, [2, 1]],
  ['Set up analytics', 'todo', 'low', null, 0, null, [9]],
  ['Design login screen', 'in_progress', 'medium', '2026-12-10', 1, 2, [4, 2]],
  ['Implement push notifications', 'todo', 'high', '2026-12-20', 1, 6, [1, 3]],
  ['Write API client', 'todo', 'medium', null, 1, 0, [3]],
  ['Export customers', 'done', 'medium', '2026-06-15', 2, 1, [3]],
  ['Connect payment provider', 'in_progress', 'high', '2026-12-15', 3, 1, [3, 5]],
  ['Fix double charge bug', 'todo', 'high', '2026-12-03', 3, 1, [0, 5, 3]],
  ['Button and input components', 'done', 'medium', '2026-11-01', 4, 2, [4, 2]],
  ['Write component docs', 'todo', 'low', null, 4, 3, [6]],
  ['Users table page', 'in_progress', 'medium', '2026-12-12', 5, 3, [2]],
  ['Role-based access', 'todo', 'high', '2026-12-28', 5, 1, [3, 1]],
  ['Docker images for all services', 'done', 'high', '2026-11-10', 6, 4, [7]],
  ['Deploy on every merge', 'in_progress', 'medium', '2026-12-08', 6, 4, [7]],
  ['Login flow tests', 'todo', 'medium', '2026-12-18', 7, 5, [8]],
  ['Fix flaky checkout test', 'todo', 'high', '2026-12-04', 7, 5, [8, 0]],
  ['Monthly revenue report', 'done', 'low', '2026-05-30', 8, 7, [9]],
  ['Collect customer feedback', 'in_progress', 'medium', '2027-01-15', 9, 8, [9]],
  ['Prioritize Q1 features', 'todo', 'high', '2027-01-20', 9, 9, [1, 6]],
];

async function seedIfEmpty() {
  if (await User.count() > 0) {
    return;
  }

  const passwordHash = await bcrypt.hash(SEED_PASSWORD, 10);

  await sequelize.transaction(async (transaction) => {
    const users = await User.bulkCreate(USERS.map(([name, username, role]) => ({
      name, username, role, email: `${username}@example.com`, passwordHash,
    })), { transaction, returning: true });

    await Profile.bulkCreate(USERS.map(([name, , , position, location], i) => ({
      userId: users[i].id,
      bio: `Hi, I am ${name.split(' ')[0]}.`,
      position,
      location,
    })), { transaction });

    const projects = await Project.bulkCreate(PROJECTS.map(([name, description, status, owner]) => ({
      name, description, status, ownerId: users[owner].id,
    })), { transaction, returning: true });

    const tags = await Tag.bulkCreate(
      TAGS.map(([name, color]) => ({ name, color })),
      { transaction, returning: true }
    );

    const tasks = await Task.bulkCreate(TASKS.map(([title, status, priority, dueDate, project, assignee]) => ({
      title,
      status,
      priority,
      dueDate,
      projectId: projects[project].id,
      assigneeId: assignee === null ? null : users[assignee].id,
    })), { transaction, returning: true });

    await TaskTag.bulkCreate(TASKS.flatMap(([, , , , , , tagIndexes], i) => (
      tagIndexes.map((t) => ({ taskId: tasks[i].id, tagId: tags[t].id }))
    )), { transaction });
  });

  console.log('Database seeded with sample data');
}

module.exports = { seedIfEmpty };
