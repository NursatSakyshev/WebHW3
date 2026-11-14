const { sequelize, User, Project, Task } = require('./models');

async function seedIfEmpty() {
  if (await User.count() > 0) {
    return;
  }

  await sequelize.transaction(async (transaction) => {
    const [alice, bob, chris] = await User.bulkCreate([
      { name: 'Alice Johnson', email: 'alice@example.com', role: 'admin' },
      { name: 'Bob Smith', email: 'bob@example.com', role: 'member' },
      { name: 'Chris Lee', email: 'chris@example.com', role: 'member' },
    ], { transaction, returning: true });

    const [website, mobile, archive] = await Project.bulkCreate([
      { name: 'Company Website', description: 'Redesign of the public website', ownerId: alice.id },
      { name: 'Mobile App', description: 'First version of the iOS and Android app', ownerId: alice.id },
      { name: 'Old CRM Migration', description: 'Move data from the old CRM', status: 'archived', ownerId: bob.id },
    ], { transaction, returning: true });

    await Task.bulkCreate([
      { title: 'Create wireframes', status: 'done', priority: 'high', dueDate: '2026-10-01', projectId: website.id, assigneeId: chris.id },
      { title: 'Build landing page', status: 'in_progress', priority: 'high', dueDate: '2026-11-20', projectId: website.id, assigneeId: bob.id },
      { title: 'Set up analytics', status: 'todo', priority: 'low', projectId: website.id },
      { title: 'Design login screen', status: 'in_progress', priority: 'medium', dueDate: '2026-11-25', projectId: mobile.id, assigneeId: chris.id },
      { title: 'Implement push notifications', status: 'todo', priority: 'high', dueDate: '2026-12-10', projectId: mobile.id, assigneeId: bob.id },
      { title: 'Write API client', description: 'Wrapper around the backend REST API', status: 'todo', priority: 'medium', projectId: mobile.id, assigneeId: alice.id },
      { title: 'Export customers', status: 'done', priority: 'medium', dueDate: '2026-06-15', projectId: archive.id, assigneeId: bob.id },
    ], { transaction });
  });

  console.log('Database seeded with sample data');
}

module.exports = { seedIfEmpty };
