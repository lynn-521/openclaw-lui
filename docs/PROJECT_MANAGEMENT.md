# PROJECT_MANAGEMENT.md - openclaw-lui 项目管理

## 团队调度

本项目由 **白月天（PM）** 负责整体规划与协调，调度各专业 Agent 完成开发。

| Agent | 职责 |
|-------|------|
| `rd` | 架构设计、后端开发（Express、Socket.IO、SQLite） |
| `fe` | 前端开发（像素风 UI、HTML/CSS/JS） |
| `ui` | 像素风 UI 评审、交互体验优化 |
| `qa` | 功能测试、权限测试 |
| `reviewer` | 代码审查 |
| `op` | 部署、发布 |

## 开发流程

```
需求确认（PM）
  ↓
架构设计（RD）
  ↓
代码开发（RD/FE）
  ↓
代码审查（reviewer）
  ↓
功能测试（QA）
  ↓
部署上线（OP）
```

## Git 使用规范

### 分支策略
- `main`：稳定版（受保护）
- `dev`：开发主线
- `feat/<功能名>`：功能分支
- `fix/<问题名>`：修复分支

### Commit 规范
```
feat: 新功能
fix: 修复问题
docs: 文档更新
style: 代码格式（不影响功能）
refactor: 重构
test: 测试相关
chore: 构建/工具
```

### 工作流
1. 从 `dev` 创建 `feat/xxx` 分支
2. 开发完成后提 PR 到 `dev`
3. Review 通过后合并
4. 稳定时 `dev` 合并到 `main`

## 环境变量

```bash
OPENCLAW_GATEWAY_URL=http://127.0.0.1:18789
PORT=3000
SESSION_SECRET=<随机字符串>
DB_PATH=./data/lui.db
```

## 启动命令

```bash
npm install
npm run dev    # 开发模式
npm run build  # 生产构建
npm start      # 生产运行
npm test       # 测试
```

## 接口规范

### REST API

| Method | Path | 描述 | 权限 |
|--------|------|------|------|
| POST | /api/auth/login | 登录 | 公开 |
| POST | /api/auth/logout | 登出 | 需要token |
| GET | /api/agents | 智能体列表 | 需登录 |
| GET | /api/agents/:id | 智能体详情 | 需登录 |
| GET | /api/agents/:id/status | 智能体实时状态 | 需登录（WebSocket优先） |
| GET | /api/sessions | 会话列表 | 需权限 |
| PUT | /api/agents/:id/config | 修改智能体配置 | 管理员 |
| GET | /api/plugins | 插件列表 | 需登录 |
| PUT | /api/plugins/:id | 修改插件配置 | 管理员 |
| GET | /api/channels | 渠道列表 | 需登录 |
| PUT | /api/channels/:id | 修改渠道配置 | 管理员 |
| POST | /api/office/decorate | 应用装修 | 管理员 |
| GET | /api/office/decorations | 装修列表 | 需登录 |

### WebSocket 事件

| Event | 方向 | 描述 |
|--------|------|------|
| `agent:status` | Server→Client | 智能体状态变更 |
| `agent:task` | Server→Client | 任务开始/完成 |
| `agent:error` | Server→Client | 智能体报错 |
| `office:decorate` | Server→Client | 装修更新推送 |
