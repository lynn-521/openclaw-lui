# openclaw-lui

> 像素风 OpenClaw 办公室管理系统

把 OpenClaw 多智能体团队变成一间像素风小龙虾办公室，让管理更直观、更有温度。

## 功能特性

- 🏢 **像素风办公室**：工作区、休息区、医务室、独立办公室，真实呈现智能体协作状态
- 🤖 **智能体可视化**：工作中显示任务和成果，悬停查看详情，点击操作
- ⚡ **实时状态**：WebSocket 实时推送，状态秒级更新
- 🎨 **自定义装修**：AI 生图或上传图片，打造专属办公室风格
- 🔐 **权限分级**：viewer / user / admin 三级权限，无权限只能看状态
- ⚙️ **配置管理**：智能体、插件、技能、渠道，一个界面全搞定

## 技术栈

- Node.js + Express.js
- Socket.IO（实时通信）
- SQLite（本地持久化）
- 原生 HTML/CSS/JS（像素风 UI）
- OpenClaw Gateway API（集成）

## 快速开始

```bash
git clone https://github.com/lynn-521/openclaw-lui.git
cd openclaw-lui
npm install
npm run dev
```

访问 `http://localhost:3000`

## 文档

- [需求文档](docs/PROJECT_BRIEF.md)
- [项目管理](docs/PROJECT_MANAGEMENT.md)
- [项目状态](docs/PROJECT_STATUS.md)

## 开发团队

| Agent | 角色 |
|-------|------|
| 白月天 | PM / 项目管理 |
| 枫眠 | 前端开发 |
| 潜渊 | 后端开发 |
| 瑾瑜 | 测试验证 |
| 鉴衡 | 代码审查 |
| 织星 | UI 设计 |
| 磐石 | 运维部署 |

## License

MIT
