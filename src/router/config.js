'use strict';

const express = require('express');
const fs = require('fs');
const path = require('path');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const OPENCLAW_CONFIG_PATH = path.resolve(process.env.APPDATA || process.env.HOME, '.openclaw/openclaw.json');

function readOpenClawConfig() {
  if (!fs.existsSync(OPENCLAW_CONFIG_PATH)) {
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(OPENCLAW_CONFIG_PATH, 'utf8'));
  } catch {
    return null;
  }
}

function getNestedValue(obj, keyPath) {
  if (!keyPath) return obj;
  const keys = keyPath.split('/');
  let value = obj;
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      return undefined;
    }
  }
  return value;
}

/**
 * GET /api/config          — 读取完整 openclaw.json
 * GET /api/config/{*}      — 读取 openclaw.json 子路径（只读）
 */
router.get('/', requireAuth, (req, res) => {
  try {
    const config = readOpenClawConfig();
    if (!config) {
      return res.status(404).json({ error: 'openclaw.json not found' });
    }
    res.json(config);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/*name', requireAuth, (req, res) => {
  try {
    const config = readOpenClawConfig();
    if (!config) {
      return res.status(404).json({ error: 'openclaw.json not found' });
    }

    const keyPath = req.params.name || '';
    if (!keyPath) {
      return res.json(config);
    }

    const value = getNestedValue(config, keyPath);
    if (value === undefined) {
      return res.status(404).json({ error: `config key not found: ${keyPath}` });
    }

    res.json(value);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
