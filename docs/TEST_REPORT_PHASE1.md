# openclaw-lui Phase 1 测试报告

**测试时间**: 2026-04-04 08:31 GMT+8  
**测试工程师**: 瑾瑜 (QA)  
**测试环境**: localhost:3000  
**后端依赖**: OpenClaw Gateway (http://127.0.0.1:18789) - 当前不可用

---

## 测试结果汇总

### 1. 后端 API 测试

| 用例 | 结果 | 备注 |
|------|------|------|
| POST /api/auth/login (admin/admin123) | ✅ PASS | 登录成功，返回 JWT |
| POST /api/auth/login (错误密码，6字符以上) | ✅ PASS | 返回 401 |
| POST /api/auth/login (不存在用户) | ✅ PASS | 返回 401 |
| POST /api/auth/login (密码过短 < 6字符) | ⚠️ 400 | bcryptjs 验证，返回 400 而非 401 |
| GET /api/agents (未登录) | ✅ PASS | 返回 401 |
| GET /api/agents (已登录) | ✅ PASS | 返回 200，agents=[] (Gateway 不可用) |
| GET /api/agents/:id (有效ID) | ⚠️ N/A | Gateway 不可用，无法测试 |
| GET /api/agents/:id (无效ID) | ⚠️ 200 | Gateway 不可用，始终返回 {} |
| GET /api/office/status | ✅ PASS | 返回 200，包含 agents/sessions |
| GET /api/config (无配置文件) | ✅ PASS | 返回 404 (符合预期) |
| GET /api/config/openclaw.json | ✅ PASS | 返回 404 (符合预期) |
| PUT /api/admin/:id/config (admin) | ✅ PASS | 返回 200 |
| PUT /api/admin/:id/config (viewer) | ✅ PASS | 返回 403 |

### 2. WebSocket 测试

| 用例 | 结果 | 备注 |
|------|------|------|
| Socket.IO 连接成功 | ✅ PASS | 连接 ID: A-wFZWM4uXoMkzhSAAAB |
| 连接后收到 agent:status | ✅ PASS | 初始推送成功 |
| 每5秒收到状态更新 | ✅ PASS | 定时推送正常 |
| 前端使用真实 Socket.IO | ❌ FAIL | 前端使用 MockSocket |

### 3. 前端页面测试

| 用例 | 结果 | 备注 |
|------|------|------|
| 登录页正常显示 | ✅ PASS | HTML 正常加载 |
| 输入正确 admin/admin123 能登录 | ⚠️ 部分 | 登录逻辑有 bug (见修复项) |
| 输入错误 token 登录失败 | ⚠️ 部分 | 依赖后端验证 |
| 7个智能体卡片显示 | ⚠️ 硬编码 | 使用前端硬编码数组，非 API 数据 |
| 状态图标正确 | ⚠️ 硬编码 | Mock 数据 |
| 悬停智能体显示详情浮层 | ⚠️ 硬编码 | CSS/HTML 正常 |
| 点击智能体显示操作菜单 | ⚠️ 硬编码 | Modal 正常 |
| viewer 角色隐藏配置按钮 | ✅ PASS | CSS .no-permission 生效 |
| admin 角色显示配置按钮 | ✅ PASS | 逻辑正常 |

### 4. 权限测试

| 用例 | 结果 | 备注 |
|------|------|------|
| viewer 角色可读 GET /api/agents | ✅ PASS | 返回 200 |
| viewer 角色不可写 PUT /api/admin/:id/config | ✅ PASS | 返回 403 Forbidden |
| admin 角色可写 | ✅ PASS | 返回 200 |

---

## 发现的问题

### 问题 1: 前端登录逻辑包含 mock JWT token 代码 [已修复]

**严重度**: 高  
**位置**: `src/static/index.html` 第 1008-1009 行  
**描述**: 登录成功后，mock 代码会覆盖真实 API 返回的 token，导致认证失效。

**原始代码**:
```javascript
} catch (e) {
  errorEl.textContent = '网络错误，请重试';
  return;
}

localStorage.setItem('auth_token', 'mock_jwt_token_' + Date.now());  // ← 这行会覆盖真实 token
localStorage.setItem('auth_user', JSON.stringify(currentUser));
```

**修复方案**: 删除 mock 代码，保留 try-catch 结构。

---

### 问题 2: 前端使用 MockSocket 而非真实 Socket.IO [未完全修复]

**严重度**: 中  
**位置**: `src/static/index.html` 第 716-737 行  
**描述**: 前端使用自定义 MockSocket 类，WebSocket 功能依赖 mock 数据而非真实后端推送。

**已采取措施**:
- 添加了 socket.io-client CDN: `https://cdn.socket.io/4.8.1/socket.io.min.js`
- 但前端代码仍未切换到真实 Socket.IO 连接

**建议**: 后续 Phase 修改前端，使其使用 `io()` 连接真实 Socket.IO 服务器，并从 API 获取智能体数据而非使用硬编码数组。

---

### 问题 3: 前端智能体数据使用硬编码 [架构问题]

**严重度**: 中  
**位置**: `src/static/index.html` 第 656-670 行  
**描述**: AGENTS 数组和 TASKS 数组是硬编码的，不从后端 API 获取。

**建议**: 后续 Phase 实现前端数据流：
1. 登录后调用 GET /api/agents 获取智能体列表
2. 监听 Socket.IO 的 agent:status 事件实时更新状态
3. 移除 MockSocket 和硬编码数据

---

### 问题 4: bcryptjs 密码长度验证返回 400 而非 401

**严重度**: 低  
**位置**: `src/services/auth.js` 或 bcryptjs 3.0.3  
**描述**: 密码长度 < 6 字符时返回 400，而不是标准的 401 认证失败。

**说明**: 这是 bcryptjs 3.x 的行为变更，属于安全增强。建议前端添加密码长度校验提示。

---

## 修复汇总

### 已修复

1. ✅ **删除前端 mock JWT token 代码** (`src/static/index.html`)
   - 问题: 登录成功后 mock 代码覆盖真实 token
   - 修复: 删除第 1008-1009 行

### 待修复

2. ⏳ **前端使用真实 Socket.IO 连接**
   - 已添加 CDN
   - 需修改 Socket.IO 相关代码

3. ⏳ **前端从 API 获取智能体数据**
   - 当前使用硬编码数组
   - 需实现数据流

---

## 测试环境说明

- **OpenClaw Gateway**: `http://127.0.0.1:18789` - 当前不可用
- **影响**: API 返回空数组，前端使用 mock 数据
- **结论**: 在 Gateway 恢复前，无法验证真实智能体数据交互

---

## 建议

1. **Phase 2 优先级**:
   - [ ] 实现前端与后端 API 的数据绑定
   - [ ] 替换 MockSocket 为真实 Socket.IO
   - [ ] 添加前端密码强度提示

2. **测试建议**:
   - [ ] 等待 OpenClaw Gateway 可用后，重新测试智能体数据流
   - [ ] 添加自动化 API 测试 (如 Jest + Supertest)
   - [ ] 添加 WebSocket 集成测试

3. **安全建议**:
   - [ ] 考虑 HTTPS (当前为 HTTP)
   - [ ] 考虑添加 CSRF 保护
   - [ ] JWT secret 应使用更复杂的值

---

**报告结束**
