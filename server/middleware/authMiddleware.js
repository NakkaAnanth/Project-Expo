const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getEnv } = require('../config/env');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const extractToken = (req) => {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
};

const protect = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new AppError('Authentication required. Please log in to continue.', 401);
  }

  const { JWT_SECRET } = getEnv();
  const decoded = jwt.verify(token, JWT_SECRET);

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError('Account associated with this token no longer exists.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Contact an administrator.', 403);
  }

  req.user = user;
  next();
});

const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    return next();
  }

  try {
    const { JWT_SECRET } = getEnv();
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (user && user.isActive) {
      req.user = user;
    }
  } catch {
    // Public routes ignore invalid/expired optional tokens
  }
  next();
});

const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required.', 401));
  }
  if (!allowedRoles.includes(req.user.role)) {
    return next(
      new AppError(
        `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
        403
      )
    );
  }
  return next();
};

module.exports = {
  protect,
  optionalAuth,
  authorizeRoles,
};
