'use strict';

const { verify } = require('../services/auth');

/**
 * 验证 JWT，设置 req.user
 */
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: no token provided' });
  }

  const token = authHeader.slice(7);
  const user = verify(token);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized: invalid token' });
  }

  req.user = user;
  next();
}

/**
 * 检查用户权限
 * @param {string[]} roles - 允许的角色数组
 */
function requireRole(roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
    }
    next();
  };
}

module.exports = { requireAuth, requireRole };
