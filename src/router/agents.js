'use strict';

const express = require('express');
const { requireAuth } = require('../middleware/auth');
const openclawService = require('../services/openclaw');

const router = express.Router();

/**
 * GET /api/agents
 * 获取所有智能体列表（需登录）
 */
router.get('/', requireAuth, async (req, res) => {
  try {
    const agents = await openclawService.getAgents();
    res.json({ agents });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/**
 * GET /api/agents/:id
 * 获取单个智能体状态
 */
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const agent = await openclawService.getAgentStatus(req.params.id);
    res.json(agent);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
