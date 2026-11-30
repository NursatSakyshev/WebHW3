const app = require('./app');
const config = require('./config');
const { sequelize } = require('./models');
const { seedIfEmpty } = require('./seed');

async function start() {
  await sequelize.authenticate();
  await sequelize.sync();
  await seedIfEmpty();

  const server = app.listen(config.port, () => {
    console.log(`${config.appName} is running on port ${config.port}`);
  });

  function shutdown(signal) {
    console.log(`${signal} received, shutting down`);
    server.close(async () => {
      await sequelize.close();
      process.exit(0);
    });
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start().catch((err) => {
  console.error('Failed to start:', err.message);
  process.exit(1);
});
