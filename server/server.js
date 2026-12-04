const { validateEnv } = require('./config/env');
const connectDB = require('./config/db');
const { disconnectDB } = require('./config/db');
const createApp = require('./app');

const startServer = async () => {
  let env;
  try {
    env = validateEnv();
  } catch (err) {
    console.error(`[Startup Configuration Error] ${err.message}`);
    process.exit(1);
  }

  try {
    await connectDB();
  } catch {
    process.exit(1);
  }

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(
      `Project Expo API server running in ${env.NODE_ENV} mode on http://127.0.0.1:${env.PORT}`
    );
  });

  const shutdown = async (signal) => {
    console.log(`\n${signal} received. Closing HTTP server and database...`);
    server.close(async () => {
      await disconnectDB().catch(() => {});
      console.log('HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

startServer();
