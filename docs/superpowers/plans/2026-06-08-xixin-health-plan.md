# 熙心健康体检项目实施计划

> **创建日期：** 2026-06-08  
> **项目类型：** 前后端分离Web应用  
> **技术栈：** Vue 3 + FastAPI + MySQL + ECharts

---

## 项目概述

**项目名称：** 熙心健康体检管理系统  
**项目目标：** 为用户提供完整的健康体检服务，包括在线预约、体检报告管理、健康数据分析和可视化展示

---

## 技术架构

```
┌─────────────────┐    HTTP/REST    ┌─────────────────┐    SQL    ┌─────────────┐
│   Vue 3 Frontend │ ←──────────────→  │ FastAPI Backend  │ ←────────→  │   MySQL DB   │
│  + Element Plus  │                │  + SQLAlchemy     │            │             │
│  + ECharts       │                │  + JWT Auth       │            │             │
└─────────────────┘                └─────────────────┘            └─────────────┘
```

---

## 核心功能模块

### 1. 用户认证与个人信息管理
- 用户注册/登录（JWT认证）
- 个人信息查看和修改
- 密码修改
- 健康档案管理（过敏史、既往病史）

### 2. 体检预约
- 体检套餐浏览
- 预约时间选择
- 体检机构选择
- 预约记录管理（查看/取消）

### 3. 订单管理
- 订单创建
- 订单支付状态跟踪
- 订单历史记录
- 订单详情查看

### 4. 体检报告管理
- 报告上传（管理员）
- 报告查看和下载
- 报告解读
- 异常指标标注

### 5. 历年体检报告对比
- 多年度数据选择
- 指标变化趋势图表
- 关键指标对比分析
- 导出对比报告

### 6. 数据可视化展示
- 体检人数统计仪表盘
- 异常指标分布饼图
- 月度体检量趋势图
- 年龄段分布柱状图

### 7. 体检异常数据分析
- 异常指标统计
- 异常趋势分析
- 高风险预警
- 健康建议生成

---

## 项目目录结构

### 前端结构 (frontend/)

```
frontend/
├── public/
├── src/
│   ├── api/              # API请求模块
│   │   ├── index.ts
│   │   ├── user.ts
│   │   ├── appointment.ts
│   │   ├── order.ts
│   │   └── report.ts
│   ├── assets/           # 静态资源
│   ├── components/       # 公共组件
│   │   ├── Layout.vue
│   │   ├── Header.vue
│   │   └── Sidebar.vue
│   ├── router/           # 路由配置
│   │   └── index.ts
│   ├── stores/           # 状态管理(Pinia)
│   │   ├── user.ts
│   │   └── appointment.ts
│   ├── views/            # 页面组件
│   │   ├── Home.vue
│   │   ├── user/
│   │   ├── appointment/
│   │   ├── order/
│   │   ├── report/
│   │   └── analysis/
│   ├── utils/           # 工具函数
│   │   └── request.ts
│   ├── App.vue
│   └── main.ts
├── package.json
├── vite.config.ts
└── tsconfig.json
```

### 后端结构 (backend/)

```
backend/
├── app/
│   ├── api/              # API路由
│   │   ├── v1/
│   │   │   ├── user.py
│   │   │   ├── appointment.py
│   │   │   ├── order.py
│   │   │   └── report.py
│   │   └── deps.py       # 依赖注入
│   ├── core/             # 核心配置
│   │   ├── config.py
│   │   ├── security.py
│   │   └── database.py
│   ├── models/           # 数据库模型
│   │   ├── user.py
│   │   ├── appointment.py
│   │   ├── order.py
│   │   └── report.py
│   ├── schemas/          # Pydantic模型
│   │   ├── user.py
│   │   ├── appointment.py
│   │   ├── order.py
│   │   └── report.py
│   ├── services/         # 业务逻辑
│   │   ├── user_service.py
│   │   └── report_service.py
│   ├── main.py           # 应用入口
│   └── init_db.py        # 数据库初始化
├── requirements.txt
└── run.py
```

---

## 数据库设计

### 用户表 (users)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键 |
| username | VARCHAR(50) | 用户名 |
| email | VARCHAR(100) | 邮箱 |
| password_hash | VARCHAR(255) | 密码哈希 |
| real_name | VARCHAR(50) | 真实姓名 |
| phone | VARCHAR(20) | 电话 |
| id_card | VARCHAR(20) | 身份证号 |
| birthday | DATE | 生日 |
| gender | ENUM | 性别 |
| allergy_history | TEXT | 过敏史 |
| medical_history | TEXT | 既往病史 |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

### 体检套餐表 (packages)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键 |
| name | VARCHAR(100) | 套餐名称 |
| description | TEXT | 套餐描述 |
| price | DECIMAL | 价格 |
| items | JSON | 体检项目列表 |
| image_url | VARCHAR(255) | 图片URL |

### 预约表 (appointments)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键 |
| user_id | INT | 用户ID |
| package_id | INT | 套餐ID |
| hospital_id | INT | 医院ID |
| appointment_date | DATE | 预约日期 |
| appointment_time | TIME | 预约时间 |
| status | ENUM | 状态(待确认/已确认/已完成/已取消) |
| created_at | DATETIME | 创建时间 |

### 订单表 (orders)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键 |
| order_no | VARCHAR(50) | 订单号 |
| user_id | INT | 用户ID |
| appointment_id | INT | 预约ID |
| total_amount | DECIMAL | 总金额 |
| payment_status | ENUM | 支付状态 |
| payment_time | DATETIME | 支付时间 |
| created_at | DATETIME | 创建时间 |

### 体检报告表 (reports)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键 |
| user_id | INT | 用户ID |
| appointment_id | INT | 预约ID |
| report_date | DATE | 报告日期 |
| report_file | VARCHAR(255) | 报告文件路径 |
| summary | TEXT | 报告摘要 |
| abnormal_items | JSON | 异常项目 |
| indicators | JSON | 体检指标 |
| created_at | DATETIME | 创建时间 |

---

## API接口设计

### 认证模块
- `POST /api/v1/auth/register` - 用户注册
- `POST /api/v1/auth/login` - 用户登录
- `POST /api/v1/auth/refresh` - 刷新Token

### 用户模块
- `GET /api/v1/users/me` - 获取当前用户信息
- `PUT /api/v1/users/me` - 更新用户信息
- `PUT /api/v1/users/password` - 修改密码

### 体检预约模块
- `GET /api/v1/packages` - 获取体检套餐列表
- `GET /api/v1/packages/{id}` - 获取套餐详情
- `POST /api/v1/appointments` - 创建预约
- `GET /api/v1/appointments` - 获取预约列表
- `PUT /api/v1/appointments/{id}` - 更新预约
- `DELETE /api/v1/appointments/{id}` - 取消预约

### 订单模块
- `POST /api/v1/orders` - 创建订单
- `GET /api/v1/orders` - 获取订单列表
- `GET /api/v1/orders/{id}` - 获取订单详情
- `PUT /api/v1/orders/{id}/pay` - 支付订单

### 报告模块
- `GET /api/v1/reports` - 获取报告列表
- `GET /api/v1/reports/{id}` - 获取报告详情
- `GET /api/v1/reports/compare` - 历年报告对比
- `GET /api/v1/reports/{id}/indicators` - 获取指标数据

### 数据分析模块
- `GET /api/v1/analysis/dashboard` - 仪表盘数据
- `GET /api/v1/analysis/abnormal` - 异常数据分析
- `GET /api/v1/analysis/trends` - 趋势分析

---

## 实施阶段

### 阶段一：项目初始化（1天）
1. 搭建前端项目（Vue 3 + Vite + TypeScript）
2. 搭建后端项目（FastAPI + SQLAlchemy）
3. 配置MySQL数据库连接
4. 配置CORS和开发环境

### 阶段二：用户认证系统（2天）
1. 实现JWT认证机制
2. 用户注册/登录API
3. 前端登录页面和路由守卫
4. 个人信息管理功能

### 阶段三：体检预约模块（2天）
1. 体检套餐管理API
2. 预约创建和查询功能
3. 前端预约界面开发
4. 预约日历组件

### 阶段四：订单管理模块（2天）
1. 订单创建和状态管理
2. 订单支付流程（模拟）
3. 订单列表和详情页

### 阶段五：体检报告管理（2天）
1. 报告上传和存储
2. 报告查看和下载
3. 异常指标标注
4. PDF报告生成

### 阶段六：历年对比功能（2天）
1. 多年度报告查询
2. 指标对比算法
3. 对比图表展示
4. 导出功能

### 阶段七：数据可视化（2天）
1. 仪表盘页面开发
2. ECharts图表集成
3. 实时数据统计
4. 管理员数据面板

### 阶段八：异常分析模块（2天）
1. 异常数据统计API
2. 趋势分析算法
3. 健康建议生成
4. 预警系统

### 阶段九：测试与部署（2天）
1. 功能测试和修复
2. 性能优化
3. 部署文档编写
4. 项目演示

---

## 任务清单

### 任务 1: 项目初始化

**目标：** 完成前后端项目骨架搭建

**前端任务：**
- [ ] 初始化Vue 3项目: `npm create vite@latest frontend -- --template vue-ts`
- [ ] 安装依赖: `npm install element-plus @element-plus/icons-vue echarts vue-router pinia axios`
- [ ] 配置Vite代理（解决跨域）
- [ ] 创建基础路由和布局组件

**后端任务：**
- [ ] 创建Python虚拟环境
- [ ] 安装依赖: `pip install fastapi uvicorn sqlalchemy pymysql python-jose passlib python-multipart`
- [ ] 创建FastAPI应用入口
- [ ] 配置数据库连接
- [ ] 创建基础Models

---

### 任务 2: 用户认证系统

**目标：** 实现完整的JWT认证流程

**后端任务：**
- [ ] 创建用户模型（User Model）
- [ ] 创建Pydantic Schemas
- [ ] 实现密码哈希和验证
- [ ] 实现JWT Token生成
- [ ] 创建登录/注册API
- [ ] 创建用户信息API

**前端任务：**
- [ ] 创建API请求封装
- [ ] 创建登录/注册页面
- [ ] 实现Token存储和刷新
- [ ] 配置路由守卫
- [ ] 创建用户信息页面

---

### 任务 3: 体检预约功能

**目标：** 实现套餐浏览和预约功能

**后端任务：**
- [ ] 创建套餐模型
- [ ] 创建预约模型
- [ ] 实现套餐CRUD API
- [ ] 实现预约API
- [ ] 添加时间段验证

**前端任务：**
- [ ] 创建套餐列表页面
- [ ] 创建套餐详情页面
- [ ] 创建预约表单
- [ ] 创建预约列表页面
- [ ] 添加日期选择组件

---

### 任务 4: 订单管理功能

**目标：** 实现订单创建和支付流程

**后端任务：**
- [ ] 创建订单模型
- [ ] 实现订单API
- [ ] 实现支付模拟逻辑

**前端任务：**
- [ ] 创建订单确认页面
- [ ] 创建订单列表页面
- [ ] 创建订单详情页面
- [ ] 集成支付流程

---

### 任务 5: 体检报告功能

**目标：** 实现报告管理和查看

**后端任务：**
- [ ] 创建报告模型
- [ ] 实现报告上传API
- [ ] 实现报告查询API
- [ ] 实现异常指标提取

**前端任务：**
- [ ] 创建报告列表页面
- [ ] 创建报告详情页面
- [ ] 实现PDF预览
- [ ] 添加异常标注高亮

---

### 任务 6: 历年报告对比

**目标：** 实现多年度数据对比

**后端任务：**
- [ ] 实现报告对比API
- [ ] 实现指标变化计算
- [ ] 添加趋势分析算法

**前端任务：**
- [ ] 创建报告选择组件
- [ ] 创建对比图表组件
- [ ] 实现指标折线图
- [ ] 添加导出功能

---

### 任务 7: 数据可视化仪表盘

**目标：** 实现管理员数据面板

**后端任务：**
- [ ] 实现统计API
- [ ] 实现图表数据聚合
- [ ] 添加缓存优化

**前端任务：**
- [ ] 创建仪表盘首页
- [ ] 实现ECharts图表
- [ ] 添加实时刷新
- [ ] 创建各类型图表组件

---

### 任务 8: 异常数据分析

**目标：** 实现健康异常分析

**后端任务：**
- [ ] 实现异常统计API
- [ ] 实现趋势分析
- [ ] 实现健康建议生成

**前端任务：**
- [ ] 创建异常分析页面
- [ ] 实现异常分布图
- [ ] 创建健康报告卡片
- [ ] 添加预警提示

---

### 任务 9: 项目测试与部署

**目标：** 完成测试并准备部署

**任务：**
- [ ] 编写单元测试
- [ ] 进行功能测试
- [ ] 性能优化
- [ ] 编写部署文档
- [ ] 创建演示脚本

---

## 技术要点

### 前端要点
1. **Vue 3 Composition API** - 使用 `<script setup>` 语法
2. **TypeScript** - 完整的类型定义
3. **Pinia** - 状态管理
4. **ECharts** - 数据可视化
5. **Axios** - HTTP请求封装（请求拦截器、响应拦截器）

### 后端要点
1. **FastAPI** - 高性能异步框架
2. **SQLAlchemy** - ORM框架
3. **Pydantic** - 数据验证
4. **JWT** - 身份认证
5. **Passlib** - 密码加密

---

## 开发规范

### Git提交规范
```
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式
refactor: 代码重构
test: 测试相关
chore: 构建/工具
```

### 代码规范
- 前后端均使用 TypeScript 类型定义
- API响应统一格式: `{ code, message, data }`
- 错误处理统一格式
- 代码注释清晰明了

---

## 预期成果

1. **完整的前后端分离项目**
2. **RESTful API 接口**
3. **友好的用户界面**
4. **完善的数据可视化**
5. **完整的项目管理文档**

---

> 规划完成时间：2026-06-08  
> 预计总工期：17个工作日
