'use strict';

const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

/**
 * PUT /api/agents/:id/config
 * 修改智能体配置（需 admin 权限）
 * Body: { config: { ... } }
 */
router.put('/:id/config', requireAuth, requireRole(['admin']), (req, res) => {
  const { id } = req.params;
  const { config } = req.body;

  if (!config || typeof config !== 'object') {
    return res.status(400).json({ error: 'config object required' });
  }

  // TODO: 调用 OpenClaw Gateway API 写入配置
  // 目前先返回占位响应
  console.log(`[Admin] Update agent ${id} config:`, JSON.stringify(config));

  res.json({ message: 'config updated', agentId: id, config });
});

module.exports = router;
