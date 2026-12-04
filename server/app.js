const express = require('express');
const cors = require('cors');
const { getEnv } = require('./config/env');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const AppError = require('./utils/AppError');

const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const fileRoutes = require('./routes/fileRoutes');
const teamRoutes = require('./routes/teamRoutes');
const studentRoutes = require('./routes/studentRoutes');
const mentorRoutes = require('./routes/mentorRoutes');
const adminRoutes = require('./routes/adminRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const createApp = () => {
  const app = express();
  const { CLIENT_URL, NODE_ENV } = getEnv();

  const allowedOrigins = new Set(
    CLIENT_URL.split(',')
      .map((origin) => origin.trim())
      .filter(Boolean)
      .flatMap((origin) => {
        if (origin.includes('localhost')) {
          return [origin, origin.replace('localhost', '127.0.0.1')];
        }
        if (origin.includes('127.0.0.1')) {
          return [origin, origin.replace('127.0.0.1', 'localhost')];
        }
        return [origin];
      })
  );

  const isLocalDevOrigin = (origin) =>
    NODE_ENV === 'development' &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (
          !origin ||
          allowedOrigins.has(origin) ||
          allowedOrigins.has('*') ||
          isLocalDevOrigin(origin)
        ) {
          return callback(null, true);
        }
        return callback(new AppError(`CORS policy blocked request from ${origin}`, 403));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  app.get('/api/health', (req, res) => {
    res.status(200).json({
      success: true,
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/files', fileRoutes);
  app.use('/api/teams', teamRoutes);
  app.use('/api/student', studentRoutes);
  app.use('/api/mentor', mentorRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/schedules', scheduleRoutes);
  app.use('/api/notifications', notificationRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};

module.exports = createApp;
