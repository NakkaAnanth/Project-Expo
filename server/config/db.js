const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const mongoose = require('mongoose');
const { getEnv } = require('./env');

let localMongoServer = null;

const isPortOpen = (port, host = '127.0.0.1', timeoutMs = 800) =>
  new Promise((resolve) => {
    const socket = new net.Socket();
    let settled = false;

    const finish = (result) => {
      if (!settled) {
        settled = true;
        socket.destroy();
        resolve(result);
      }
    };

    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
    socket.connect(port, host);
  });

const parseLocalMongoTarget = (uri) => {
  const match = String(uri).match(
    /^mongodb:\/\/(?:127\.0\.0\.1|localhost):(\d+)(?:\/([^?]+))?/i
  );
  if (!match) return null;
  return {
    port: Number(match[1]) || 27017,
    dbName: match[2] || 'project_expo_db',
  };
};

const findCachedMongodBinary = () => {
  const cacheDir = path.join(os.homedir(), '.cache', 'mongodb-binaries');
  if (!fs.existsSync(cacheDir)) return null;

  const entries = fs.readdirSync(cacheDir);
  const exe = entries.find((name) => /^mongod.*\.exe$/i.test(name));
  return exe ? path.join(cacheDir, exe) : null;
};

const ensureLocalMongoIfNeeded = async (uri) => {
  const localTarget = parseLocalMongoTarget(uri);
  if (!localTarget) return false;

  const alreadyRunning = await isPortOpen(localTarget.port, '127.0.0.1');
  if (alreadyRunning) return false;

  let MongoMemoryServer;
  try {
    ({ MongoMemoryServer } = require('mongodb-memory-server-core'));
  } catch {
    try {
      ({ MongoMemoryServer } = require('mongodb-memory-server'));
    } catch {
      return false;
    }
  }

  const dbPath = path.resolve(__dirname, '..', '.mongodb-data');
  if (!fs.existsSync(dbPath)) {
    fs.mkdirSync(dbPath, { recursive: true });
  }

  const systemBinary = findCachedMongodBinary();
  const versionMatch = systemBinary && path.basename(systemBinary).match(/(\d+\.\d+\.\d+)/);
  const binaryOptions = systemBinary
    ? {
        systemBinary,
        ...(versionMatch ? { version: versionMatch[1] } : {}),
      }
    : { version: '7.0.24' };

  console.log(
    `No MongoDB daemon detected on 127.0.0.1:${localTarget.port}. Starting persistent local MongoDB for Compass...`
  );

  let lastErr = null;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    if (await isPortOpen(localTarget.port, '127.0.0.1')) {
      return false;
    }
    try {
      localMongoServer = await MongoMemoryServer.create({
        binary: binaryOptions,
        instance: {
          ip: '127.0.0.1',
          port: localTarget.port,
          dbName: localTarget.dbName,
          dbPath,
          storageEngine: 'wiredTiger',
        },
      });
      console.log(
        `Local MongoDB ready! Connect MongoDB Compass to: mongodb://127.0.0.1:${localTarget.port}/${localTarget.dbName}`
      );
      return true;
    } catch (err) {
      lastErr = err;
      if (attempt < 3) {
        await new Promise((resolve) => setTimeout(resolve, 900));
      }
    }
  }
  throw lastErr;
};

const connectDB = async () => {
  const { MONGODB_URI } = getEnv();

  mongoose.set('strictQuery', true);

  mongoose.connection.on('error', (err) => {
    console.error(`MongoDB runtime connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected.');
  });

  try {
    const startedEmbedded = await ensureLocalMongoIfNeeded(MONGODB_URI);
    const conn = await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(
      `MongoDB connected (${startedEmbedded ? 'Local Compass Server' : 'External'}): ${conn.connection.host}:${conn.connection.port || 'Atlas'}/${conn.connection.name}`
    );
    return { conn, startedEmbedded };
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error.message);
    console.error(
      'Troubleshooting: verify MONGODB_URI in server/.env (Compass: mongodb://127.0.0.1:27017/project_expo_db, or Atlas SRV URI).'
    );
    throw error;
  }
};

const disconnectDB = async () => {
  if (localMongoServer && mongoose.connection.readyState === 1) {
    try {
      await mongoose.connection.db.admin().command({ fsync: 1 });
    } catch {
      // Ignore if already closed
    }
  }
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect().catch(() => {});
  }
  if (localMongoServer) {
    await localMongoServer.stop({ doCleanup: false }).catch(() => {});
    localMongoServer = null;
  }
};

module.exports = connectDB;
module.exports.disconnectDB = disconnectDB;
module.exports.ensureLocalMongoIfNeeded = ensureLocalMongoIfNeeded;
