# 在线订桌系统

## 项目结构

```
project/
├── backend/          # 后端服务
└── frontend/         # 前端服务

```

## 功能
- **预订系统**: 支持桌位预订
- **用户管理**: 支持注册和登录
- **预订管理**: 创建、查看、修改和取消预订

## 技术栈

### 前端
-  React + Apollo Client

### 后端
-  Nest.js + Mongoose + Apollo Server

### 数据库
-  MongoDB

## 部署开始

```bash
sh ./deploy.sh
```

#### 服务端口
- **前端**: http://localhost
- **后端**: http://localhost:3000
- **MongoDB**: localhost:27017

## demo账户
- **用户名**: staff@hilton.com
- **密码**: 123456


## 测试
测试报告位置：`backend/coverage/lcov-report/index.html`