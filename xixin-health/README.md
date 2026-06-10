# 熙心健康体检平台

软件工程 A 课程设计项目。项目是一个面向个人用户的体检综合管理平台，支持用户认证、体检套餐浏览、预约、订单、报告、历年对比、数据可视化、异常指标分析和管理后台。

## 技术栈

- 前端：React 18、TypeScript、Vite、Tailwind CSS、Recharts、ECharts、Zustand
- 后端：Node.js、Express、TypeScript、JWT、bcryptjs
- 数据存储：JSON 文件存储，开箱即用，适合课程设计和小规模演示

## 项目结构

```text
xixin-health/
  backend/                 Express + TypeScript API
    src/
      app.ts               创建 Express app，便于测试和复用
      server.ts            服务启动入口
      database/store.ts    JSON 数据读写和种子数据
      middleware/          鉴权、角色、错误处理
      modules/             auth/user/appointment/order/report/analysis
    data/                  JSON 数据文件
  frontend/                React + Vite 前端
    src/
      api/                 API 客户端
      components/          通用组件、布局、UI 组件
      pages/               页面
      store/               Zustand 状态
      types/               TypeScript 类型
```

## 快速启动

环境要求：

- Node.js >= 18
- npm >= 9

安装依赖：

```bash
npm run install:all
```

开发运行：

```bash
npm run dev:backend
npm run dev:frontend
```

访问前端：

```text
http://localhost:5173
```

后端健康检查：

```text
http://localhost:3000/api/health
```

## 演示账号

| 用户名 | 密码 | 角色 |
| --- | --- | --- |
| `admin` | `123456` | 管理员 |
| `user1` | `123456` | 普通用户，包含体检报告和可视化数据 |
| `user2` | `123456` | 普通用户 |

建议使用 `user1` 体验完整用户功能。

## 构建和质量检查

```bash
npm run build
npm run lint
npm run check
```

说明：

- `npm run build` 会同时构建后端和前端。
- `npm run lint` 检查前端代码质量。
- `npm run check` 串联构建和 lint，适合作为交付前检查。

## 生产运行

先构建：

```bash
npm run build
```

再启动后端：

```bash
npm run start
```

生产环境建议复制 `backend/.env.example` 为 `backend/.env`，至少修改 `JWT_SECRET` 为足够长的随机密钥。

## 后端 API

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | 健康检查 |
| POST | `/api/auth/register` | 用户注册 |
| POST | `/api/auth/login` | 用户登录 |
| GET | `/api/auth/profile` | 获取个人信息 |
| GET | `/api/users` | 用户列表，管理员 |
| PUT | `/api/users/profile` | 更新个人信息 |
| GET | `/api/appointments/packages` | 体检套餐列表 |
| GET | `/api/appointments` | 我的预约 |
| POST | `/api/appointments` | 创建预约 |
| PUT | `/api/appointments/:id/cancel` | 取消预约 |
| GET | `/api/orders` | 订单列表 |
| GET | `/api/reports` | 报告列表 |
| GET | `/api/reports/:id` | 报告详情 |
| GET | `/api/reports/compare` | 历年对比 |
| GET | `/api/analysis/dashboard` | 仪表盘统计 |
| GET | `/api/analysis/trend` | 趋势数据 |
| GET | `/api/analysis/radar` | 雷达图数据 |
| GET | `/api/analysis/abnormal` | 异常分析 |

## 本轮稳定性优化

- 修复前后端 TypeScript 构建配置，使项目可以稳定构建。
- 拆分后端 `createApp()` 和 `server.ts`，方便测试、部署和健康检查。
- 为异步路由增加统一异常捕获，避免业务异常绕过错误处理中间件。
- 为 JSON 数据写入增加临时文件和原子替换，降低数据文件损坏风险。
- 删除未使用的 Sequelize 连接文件，保持实现与 README 中的 JSON 存储一致。
- 增加根目录统一脚本、`.gitignore` 和 `backend/.env.example`。
