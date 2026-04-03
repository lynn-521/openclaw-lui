'use strict';

require('dotenv').config();

const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

// 初始化数据库（确保表和默认用户存在）
require('./db/sqlite');

// 路由
const authRouter = require('./router/auth');
const agentsRouter = require('./router/agents');
const officeRouter = require('./router/office');
const configRouter = require('./router/config');
const adminRouter = require('./router/admin');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

const PORT = process.env.PORT || 3000;
const STATIC_PATH = path.resolve(__dirname, 'static');

// 中间件
app.use(express.json());
app.use(express.static(STATIC_PATH));

// API 路由
app.use('/api/auth', authRouter);
app.use('/api/agents', agentsRouter);
app.use('/api/office', officeRouter);
app.use('/api/config', configRouter);
app.use('/api/admin', adminRouter);

// 根路径返回静态页面
app.get('/', (req, res) => {
  res.sendFile(path.join(STATIC_PATH, 'index.html'));
});

// WebSocket 连接处理
io.on('connection', (socket) => {
  console.log(`[WS] Client connected: ${socket.id}`);

  // 连接后立即推送当前所有智能体状态
  pushAgentStatuses(socket);

  // 断开连接
  socket.on('disconnect', () => {
    console.log(`[WS] Client disconnected: ${socket.id}`);
  });
});

// 每 5 秒轮询一次 OpenClaw Gateway 推送更新
setInterval(async () => {
  try {
    const openclawService = require('./services/openclaw');
    const agents = await openclawService.getAgents();
    io.emit('agent:status', { agents, timestamp: new Date().toISOString() });
  } catch (e) {
    console.error('[WS] Poll error:', e.message);
  }
}, 5000);

async function pushAgentStatuses(socket) {
  try {
    const openclawService = require('./services/openclaw');
    const agents = await openclawService.getAgents();
    socket.emit('agent:status', { agents, timestamp: new Date().toISOString() });
  } catch (e) {
    socket.emit('agent:status', { agents: [], error: e.message });
  }
}

// 启动
server.listen(PORT, () => {
  console.log(`[LUI] Server running on http://localhost:${PORT}`);
});

module.exports = { app, server, io };
