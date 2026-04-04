'use strict';

const express = require('express');
const authService = require('../services/auth');

const router = express.Router();

/**
 * POST /api/auth/login
 * Body: { username, password }
 */
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'username and password required' });
  }
  // 输入验证：用户名和密码长度限制
  if (username.length < 3 || username.length > 32) {
    return res.status(400).json({ error: 'username must be 3-32 characters' });
  }
  if (password.length < 6 || password.length > 128) {
    return res.status(400).json({ error: 'password must be 6-128 characters' });
  }

  const result = authService.login(username, password);
  if (!result) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  res.json(result);
});

/**
 * POST /api/auth/logout
 * 简单处理，实际 token 失效由客户端自行处理
 */
router.post('/logout', (req, res) => {
  res.json({ message: 'logged out' });
});

module.exports = router;
