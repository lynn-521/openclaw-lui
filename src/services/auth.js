'use strict';

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { getDb } = require('../db/sqlite');

const JWT_SECRET = process.env.JWT_SECRET || 'lui_jwt_secret_key_2026';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

/**
 * 用户登录，返回 JWT token
 * @param {string} username
 * @param {string} password
 * @returns {{ token: string, user: object } | null}
 */
function login(username, password) {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user) return null;

  const valid = bcrypt.compareSync(password, user.password_hash);
  if (!valid) return null;

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return {
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
      created_at: user.created_at
    }
  };
}

/**
 * 验证 JWT token，返回用户信息
 * @param {string} token
 * @returns {object | null}
 */
function verify(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (e) {
    return null;
  }
}

/**
 * 根据 ID 获取用户
 * @param {number} id
 * @returns {object | null}
 */
function getUserById(id) {
  const db = getDb();
  return db.prepare('SELECT id, username, role, created_at FROM users WHERE id = ?').get(id) || null;
}

module.exports = { login, verify, getUserById };
