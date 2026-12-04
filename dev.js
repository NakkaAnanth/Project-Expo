const path = require('path');
const { spawn } = require('child_process');
const { getEnv } = require('./server/config/env');
const {
  ensureLocalMongoIfNeeded,
  disconnectDB,
} = require('./server/config/db');

const launchNodeScript = (label, scriptRelativePath, args, cwdRelative) => {
  const cwd = path.resolve(__dirname, cwdRelative);
  const scriptPath = path.resolve(__dirname, scriptRelativePath);

  const child = spawn(process.execPath, [scriptPath, ...args], {
    cwd,
    stdio: 'inherit',
    shell: false,
  });

  child.on('error', (err) => {
    console.error(`[${label}] failed to start:`, err.message);
  });

  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`[${label}] exited with code ${code}`);
    }
  });

  return child;
};

(async () => {
  console.log('Starting InnoExpo Database, Backend (port 5000), and Frontend (port 5173)...');

  const { MONGODB_URI } = getEnv();
  if (MONGODB_URI) {
    try {
      await ensureLocalMongoIfNeeded(MONGODB_URI);
    } catch (err) {
      console.warn('Database pre-start note:', err.message);
    }
  }

  const serverProc = launchNodeScript(
    'server',
    'server/node_modules/nodemon/bin/nodemon.js',
    ['server.js'],
    'server'
  );

  const clientProc = launchNodeScript(
    'client',
    'client/node_modules/vite/bin/vite.js',
    [],
    'client'
  );

  let shuttingDown = false;
  const stopAll = async () => {
    if (shuttingDown) return;
    shuttingDown = true;
    serverProc.kill('SIGINT');
    clientProc.kill('SIGINT');
    await disconnectDB().catch(() => {});
    setTimeout(() => process.exit(0), 1500).unref();
  };

  process.on('SIGINT', stopAll);
  process.on('SIGTERM', stopAll);
})();
