const jwt = require('jsonwebtoken');
const { errorResponse } = require('../utils/response');
const prisma = require('../config/prisma');
const env = require('../config/env');

const requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return errorResponse(res, 'Authentication required', 'UNAUTHORIZED', 401);
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    
    // Verify user still exists and is active
    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    
    if (!user) {
      return errorResponse(res, 'User no longer exists', 'UNAUTHORIZED', 401);
    }
    
    if (user.active === false || user.status === 'suspended' || user.status === 'disabled') {
      return errorResponse(res, 'Account is disabled or suspended', 'UNAUTHORIZED', 403);
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return errorResponse(res, 'Token expired', 'UNAUTHORIZED', 401);
    }
    return errorResponse(res, 'Invalid token', 'UNAUTHORIZED', 401);
  }
};

const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    if (user && user.active !== false && user.status !== 'suspended' && user.status !== 'disabled') {
      req.user = user;
    }
  } catch (error) {
    // Ignore invalid tokens for optional auth
  }
  next();
};

const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Authentication required', 'UNAUTHORIZED', 401);
    }

    const allowedRoles = Array.isArray(roles) ? roles : [roles];
    
    if (!allowedRoles.includes(req.user.role)) {
      return errorResponse(res, 'Forbidden: insufficient permissions', 'FORBIDDEN', 403);
    }

    next();
  };
};

module.exports = {
  requireAuth,
  optionalAuth,
  requireRole
};
