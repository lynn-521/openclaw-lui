'use strict';

const https = require('https');

const GATEWAY_URL = process.env.OPENCLAW_GATEWAY_URL || 'http://127.0.0.1:18789';
const GATEWAY_HOST = '127.0.0.1';
const GATEWAY_PORT = 18789;

function request(path, method = 'GET') {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: GATEWAY_HOST,
      port: GATEWAY_PORT,
      path: path,
      method: method,
      headers: { 'Content-Type': 'application/json' }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch {
          resolve(data);
        }
      });
    });

    req.on('error', (e) => {
      // 网关不可用时返回空数据，避免服务崩溃
      resolve({ agents: [], sessions: [], error: e.message });
    });

    req.setTimeout(3000, () => {
      req.destroy();
      resolve({ agents: [], sessions: [], error: 'timeout' });
    });

    req.end();
  });
}

/**
 * 获取所有智能体列表
 * @returns {Promise<array>}
 */
async function getAgents() {
  try {
    const result = await request('/api/agents', 'GET');
    return Array.isArray(result) ? result : (result.agents || []);
  } catch {
    return [];
  }
}

/**
 * 获取单个智能体状态
 * @param {string} agentId
 * @returns {Promise<object>}
 */
async function getAgentStatus(agentId) {
  try {
    return await request(`/api/agents/${agentId}`, 'GET');
  } catch {
    return {};
  }
}

/**
 * 获取会话列表
 * @returns {Promise<array>}
 */
async function getSessions() {
  try {
    const result = await request('/api/sessions', 'GET');
    return Array.isArray(result) ? result : (result.sessions || []);
  } catch {
    return [];
  }
}

module.exports = { getAgents, getAgentStatus, getSessions };
