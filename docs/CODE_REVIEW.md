# 代码审查报告 - Phase 1

**审查时间**：2026-04-04  
**审查范围**：后端 (src/) + 前端 (src/static/index.html)  
**审查者**：鉴衡（代码审查智能体）

---

## 严重问题（必须修复）

### 1. 【安全】JWT Secret 硬编码 + .env 已提交仓库
- **位置**：`src/services/auth.js:6`、`.env` 文件
- **问题**：`JWT_SECRET` 有硬编码默认值 `'lui_jwt_secret_key_2026'`，且 .env 文件已在仓库中
- **风险**：任何人可从 git 历史获取 JWT secret，伪造有效 token
- **建议**：
  1. 创建 `.env.example` 只包含键名不包含值
  2. 从 git 历史中移除 .env 文件：`git filter-branch --force --index-filter 'git rm --cached --ignore-unmatch .env'`
  3. 生成新的强 JWT_SECRET（至少 32 字符随机字符串）

### 2. 【安全】默认密码太弱 + bcrypt 轮数不足
- **位置**：`src/db/sqlite.js:32`
- **问题**：`bcrypt.hashSync('admin123', 10)` - 密码 "admin123" 太弱，轮数 10 也不够
- **风险**：暴力破解风险高
- **建议**：
  1. 首次启动时生成随机强密码并输出到控制台
  2. bcrypt 轮数至少 12

### 3. 【安全】CORS 允许所有来源
- **位置**：`src/index.js:27`
- **问题**：`cors: { origin: '*' }` 允许任意来源访问
- **风险**：API 可被任何网站调用
- **建议**：改为白名单模式

### 4. 【安全】WebSocket 无认证
- **位置**：`src/index.js:38-50`
- **问题**：Socket.IO 连接不验证 JWT，任何人都可连接并获取智能体状态
- **建议**：在连接时验证 token

### 5. 【安全】前端硬编码测试凭证
- **位置**：`src/static/index.html:395-397`
- **问题**：`if (token === 'admin' && secret === 'admin')` 硬编码了测试账号
- **建议**：移除此逻辑，登录必须走后端 API

---

## 中等问题（建议修复）

### 1. bcrypt 轮数偏低
- **位置**：`src/db/sqlite.js:32`
- **建议**：从 10 提升到 12

### 2. 登录接口缺少输入验证
- **位置**：`src/router/auth.js:13-17`
- **建议**：添加 username/password 最小长度校验（如 4-32 字符）

### 3. 配置文件路径假设特定环境
- **位置**：`src/router/config.js:10`
- **问题**：`process.env.APPDATA || process.env.HOME` 在 Linux/Mac 可能指向错误路径
- **建议**：通过环境变量明确指定

### 4. openclaw.js 硬编码网关地址
- **位置**：`src/services/openclaw.js:4-5`
- **问题**：虽然读取 `GATEWAY_URL`，但实际使用硬编码的 `127.0.0.1:18789`
- **建议**：统一使用环境变量

### 5. admin 路由功能未实现
- **位置**：`src/router/admin.js:26`
- **问题**：TODO 注释，实际只有占位响应
- **建议**：实现或移除该路由

---

## 轻微问题（可选修复）

### 1. HTTP 超时硬编码
- **位置**：`src/services/openclaw.js:33` - `req.setTimeout(3000, ...)`

### 2. 轮询间隔硬编码
- **位置**：`src/index.js:53` - `setInterval(..., 5000)`

### 3. API 响应格式不统一
- 部分路由返回 `{ agents }`，部分返回数组

### 4. 缺少请求速率限制
- 登录接口无 brute-force 保护

---

## 亮点

1. **SQL 注入防护**：正确使用参数化查询
2. **JWT 鉴权中间件设计清晰**：`requireAuth` 和 `requireRole` 职责分明
3. **WebSocket 错误处理完善**：轮询有 try-catch
4. **密码安全存储**：使用 bcrypt
5. **代码组织良好**：目录结构清晰，分层合理
6. **前端 UI 出色**：像素风格独特，CSS 动画丰富
7. **环境变量管理**：使用 dotenv

---

## 总体评价

Phase 1 代码基础扎实，安全意识良好（参数化查询、bcrypt、JWT），结构清晰易维护。

**主要风险**：
- 默认密码和 JWT secret 管理不规范
- CORS 和 WebSocket 认证配置过于宽松

**推荐行动**：
1. 立即修复 5 个严重问题
2. Phase 2 补充输入验证和速率限制
3. 添加单元测试覆盖关键路径

---

*「代码即证据，审查即质量把控」*
