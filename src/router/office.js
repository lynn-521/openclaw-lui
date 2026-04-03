'use strict';

const express = require('express');
const { requireAuth } = require('../middleware/auth');
const openclawService = require('../services/openclaw');

const router = express.Router();

/**
 * GET /api/office/status
 * 合并智能体状态和会话信息（需登录）
 */
router.get('/status', requireAuth, async (req, res) => {
  try {
    const [agents, sessions] = await Promise.all([
      openclawService.getAgents(),
      openclawService.getSessions()
    ]);

    res.json({
      agents,
      sessions,
      timestamp: new Date().toISOString()
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
