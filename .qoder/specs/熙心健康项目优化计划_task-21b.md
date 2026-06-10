# 熙心健康体检管理平台优化计划

## Context

熙心健康是一个全栈体检管理平台（Express + React），当前存在以下核心问题：安全漏洞（无输入验证、无速率限制、ID冲突）、架构缺陷（store.ts职责混乱、类型不安全）、前后端API不一致（前端定义了后端未实现的接口）、性能隐患（双图表库、重复渲染）、工程化缺失（后端无lint、测试覆盖不足）。本计划专注于在不添加新功能的前提下，系统性提升代码质量和可靠性。

---

## Task 1: 修复全局 ID 生成器的 ID 冲突缺陷

**文件**: `backend/src/database/store.ts`

`_counter` 基于 `array.length + 1` 而非实际最大 ID，删除记录后会产生重复 ID。

- 改为遍历所有集合中实际的 `id` 最大值 + 1
- 为 `nextId()` 增加唯一性校验

---

## Task 2: 重构 persistData 为按集合粒度持久化

**文件**: `backend/src/database/store.ts`

每次 `persistData()` 写入全部 5 个 JSON 文件，且无错误处理。

- 新增 `persistCollection(name)` 只写入修改的集合
- `saveJSON` 增加 try/catch 和错误日志
- 保留全量 `persistData()` 仅供初始化使用

---

## Task 3: 增加后端请求输入验证（Zod）

**新增文件**: `backend/src/middleware/validate.ts`
**修改文件**: auth/user/appointment/order/report 的 controller 文件

- 安装 `zod`
- 创建通用 `validate(schema)` 中间件
- 为注册/登录/创建预约/更新个人信息定义 schema
- 密码最少6位，手机号11位，邮箱格式校验（可选）

---

## Task 4: 安全加固（速率限制、CORS、XSS）

**文件**: `backend/src/app.ts`, `backend/src/config/app.ts`

- 安装 `express-rate-limit`，对 auth 接口限制频率
- CORS 开发环境限定 localhost，不允许 `origin: true`
- 添加基础 XSS 过滤中间件

---

## Task 5: 重构 store.ts - 拆分职责

**重构文件**: `backend/src/database/store.ts`
**新增文件**: `backend/src/database/types.ts`, `seed.ts`, `persistence.ts`

- 类型定义移到 `types.ts`
- 种子数据移到 `seed.ts`
- 持久化逻辑移到 `persistence.ts`
- `store.ts` 仅保留初始化，数据通过 getter 函数访问（防止外部直接修改数组）

---

## Task 6: 修复 AuthRequest 类型和 Controller 类型断言

**修改文件**: auth.ts + 所有 controller/routes 文件

- Controller 方法签名改为 `(req: AuthRequest, res: Response)`
- 删除所有 `(req as any).userId!` 类型断言
- 路由文件中删除冗余包装函数

---

## Task 7: 消除 service 层虚假 async 和 any 类型

**修改文件**: 所有 service 文件

- 移除无实际异步操作的 `async` 关键字
- `sanitize` 返回 `Omit<UserRecord, "password">`
- `updateProfile` 参数改为 `Partial<Pick<UserRecord, ...>>`
- 消除 `(user as any)[k]` 断言

---

## Task 8: 修复前后端 API 不一致问题

**后端**: order 模块新增 pay/cancel 路由和实现；user 模块新增 getById
**前端**: `api/user.ts:7` 修复返回值为 `res.data.data`；Sidebar 移除未实现的 `/admin/reports` 链接

---

## Task 9: 统一图表库（移除 echarts 或 recharts）

**文件**: `frontend/package.json`, 相关页面组件, `vite.config.ts`

- 分析各页面实际使用的图表库，保留使用更多的
- 迁移使用较少库的页面
- 移除多余依赖，更新 manualChunks 配置

---

## Task 10: 创建统一数据获取 Hook

**新增**: `frontend/src/hooks/useFetch.ts`
**修改**: 所有页面组件数据加载逻辑

- 创建 `useFetch<T>(fetchFn, deps)` 封装 loading/error/data/refetch
- 各页面替换重复的 useEffect + useState 模式

---

## Task 11: 统一状态管理

**文件**: `appStore.ts`, `AppLayout.tsx`, `Sidebar.tsx`, `Header.tsx`

- 移除 appStore 未使用的 darkMode
- Sidebar 折叠状态统一使用 useAppStore
- Header 退出登录改用 useAuth hook 的 logout

---

## Task 12: 前端性能优化

**文件**: Sidebar, Header, 列表页, 图表组件

- 布局组件添加 React.memo
- 列表过滤逻辑使用 useMemo
- 回调函数使用 useCallback

---

## Task 13: ProfilePage 错误处理修复

**文件**: `frontend/src/pages/profile/ProfilePage.tsx`

- handleSave 添加 try/catch/finally
- 添加错误提示和防重复提交

---

## Task 14: 后端添加 ESLint + Prettier

**新增**: `.eslintrc.json`, `.prettierrc`
**修改**: `backend/package.json`

---

## Task 15: 错误信息统一管理

**新增**: `backend/src/shared/errors/messages.ts`
**修改**: 所有 service 和 controller

---

## Task 16: RESTful API 规范化

- `PUT /appointments/:id/cancel` 改为 `PATCH /appointments/:id`
- `packages` 管理接口添加 admin 权限
- 前后端同步更新

---

## Task 17: 前后端类型定义统一

**新增**: `xixin-health/shared/types/` 共享类型
**修改**: 前后端类型引用改为从 shared 导入

---

## Task 18: 补充后端 API 测试

**文件**: `backend/tests/api.test.ts`

- 补充 auth、appointment、order、report 模块测试
- 覆盖正常流程 + 异常流程 + 权限校验

---

## 执行批次

| 批次 | 任务 | 说明 |
|------|------|------|
| 第 1 批 | 1, 2, 3, 4, 6, 14 | 安全修复 + 基础设施 |
| 第 2 批 | 5, 7, 9, 10, 11, 13 | 架构重构 + 前端优化启动 |
| 第 3 批 | 8, 12, 15 | API 对齐 + 性能 + 规范 |
| 第 4 批 | 16, 17 | API 规范化 + 类型统一 |
| 第 5 批 | 18 | 测试补充 |

## 验证方案

- 每批次完成后运行 `npm run test`（后端）和 `npm run lint`（前端）
- 第 1 批完成后启动开发服务器验证基本功能正常
- 第 2 批完成后验证所有页面渲染和交互正常
- 第 3-4 批完成后用 API 测试覆盖所有接口
- 最终全量运行测试 + lint + build 确保无回归
