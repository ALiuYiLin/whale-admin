# 后端 server

后端位于 `server/`，包名 `nest-admin`。

## 技术栈

- NestJS 11 + Fastify
- TypeORM + MySQL
- Redis（缓存、验证码、在线用户、Socket.IO adapter）
- Bull 队列 + `@nestjs/schedule` 定时任务
- Swagger（`/api-docs`）

## 目录结构

```text
server/
├── src/
│   ├── modules/        # auth / system / tools / todo 等业务模块
│   ├── entities/       # 集中存放所有 @Entity
│   ├── dto/            # 集中存放所有 DTO
│   ├── model/          # 集中存放 Swagger / 响应模型
│   ├── config/         # app / database / redis / security / swagger / mailer
│   └── main.ts
├── deploy/sql/         # 数据库初始化 SQL（手动导入）
├── test/               # 测试（unit/ 镜像 src 结构）
├── scripts/            # genEnvTypes
└── .env*               # 环境变量模板与本地配置
```

## 目录约定

实体、DTO、模型按类型集中存放，业务模块只保留 controller / service / module 等入口文件：

```text
src/
├── entities/           # 所有 @Entity（含 base.entity.ts 基类）
├── dto/                # 所有请求/响应 DTO（含 pager/operator 通用 DTO）
├── model/              # 所有 Swagger / 响应模型
└── modules/<module>/
    ├── x.controller.ts
    ├── x.service.ts
    └── x.module.ts
```

引用统一走别名，例如 `~/entities/user.entity`、`~/dto/user.dto`、`~/model/user.model`。

TypeORM 的实体加载规则是 `dist/entities/**/*.entity{.ts,.js}`。

## 环境变量

`server/.env` 存放公共配置，`server/.env.development` 为本地开发配置（已 gitignore）。启动前至少需要：

```bash
cd server
cp .env.development.example .env.development
```

`JWT_SECRET`、`REFRESH_TOKEN_SECRET` 必须是至少 32 位的随机字符串，否则进程会拒绝启动。

数据库与 Redis 的默认值见 `.env.development.example`，按本地环境修改 `DB_*` / `REDIS_*`。

## 启动与构建

```bash
pnpm server:dev        # nest start -w，开发模式
pnpm server:build      # nest build
pnpm server:start:prod # NODE_ENV=production node dist/main
```

## 数据库初始化

项目不使用 ORM 迁移，库结构和种子数据都来自 `server/deploy/sql/nest_admin.sql`：

```bash
# 1. 创建库（utf8mb4）
mysql -h 127.0.0.1 -u root -p -e "CREATE DATABASE IF NOT EXISTS nest_admin DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci"

# 2. 导入结构与种子数据
mysql -h 127.0.0.1 -u root -p nest_admin < server/deploy/sql/nest_admin.sql
```

- SQL 内含 `DROP TABLE IF EXISTS`，**导入已有库会清空数据**；
- 后续改表：先改实体与本地库，再重新导出该 SQL 并提交；
- 导出时排除 `user_access_tokens`、`user_refresh_tokens`、`sys_*_log` 等运行态数据。

## 接口文档

启动后访问 `http://localhost:7001/api-docs`，JSON 为 `/api-docs/json`。

## 测试

单元测试统一放在 `server/test/unit/`，目录结构与 `src/` 镜像，`src/` 内不再放 `*.spec.ts`：

```text
server/test/
└── unit/
    ├── config/security.config.spec.ts
    ├── global/env.spec.ts
    └── modules/
        ├── system/task/task.util.spec.ts
        └── user/{demo-admin.util,user.service}.spec.ts
```

测试里统一用 `~/` 别名引用源码（Jest 通过 `moduleNameMapper` 解析）。运行：

```bash
pnpm --filter nest-admin test        # 跑一次
pnpm --filter nest-admin test:watch  # 监听
```

后续接入接口级测试时，统一放 `server/test/e2e/`，与单元测试分开。
