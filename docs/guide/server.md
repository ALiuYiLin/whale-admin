# 后端 server

后端位于 `server/`，包名 `nest-admin`。

## 技术栈

- NestJS 11 + Fastify
- TypeORM + MySQL
- Redis（缓存、验证码、JWT 黑名单/在线状态）
- Swagger（`/api-docs`）
- 无 WebSocket / SSE / Bull / 本地定时任务（Serverless 裁剪）

## Serverless（阿里云 FC）适配

当前分支 `refactor/serverless` 已移除依赖长连接、本地磁盘和常驻进程的能力：

- 移除 `socket/`（Socket.IO 网关）、`modules/sse/`（SSE 推送）、`modules/system/online/`（在线用户）
- 移除 `modules/system/task/`、`modules/tasks/`（Bull 队列与调度）、`core/queue/`、`@nestjs/schedule` 定时任务
- 移除 `modules/file/`（本地上传/存储）与静态资源服务，文件能力需改为 OSS 直传
- 移除 `modules/system/serve/`（systeminformation）
- 日志改为 stdout（由 SLS 采集），不再写本地文件
- `main.ts` 支持 `PORT` 环境变量（FC Web 函数注入），本地仍用 `APP_PORT`
- Fastify 保留，但仅保留最小 HTTP 适配器（无 static/cookie/multipart 插件）

如果后续需要实时通知或文件上传：

- 实时：API Gateway WebSocket + FC，或独立常驻实时服务；不建议在 FC 内维持 SSE/WebSocket
- 定时任务：FC 定时触发器调用受保护接口
- 文件：前端直传 OSS，FC 只签发 STS/回调

> 前端（`web`）也已同步移除 SSE store、在线用户/服务监控/任务调度/系统工具页面及相关 API 调用；头像上传入口随本地上传能力一起移除。

## 目录结构

```text
server/
├── src/
│   ├── config/         # 配置（app/database/redis/security/swagger/mailer）+ env 校验
│   ├── common/         # 纯框架能力：adapters/constants/decorators/exceptions/filters/interceptors/middlewares/pipes/utils
│   ├── core/           # 基础设施：database/cache/logger/mailer/queue/event/http-client/helper
│   ├── shared/         # 业务共享：pagination/permission
│   ├── common/dto/     # 通用 DTO（Pager/Operator）
│   ├── modules/        # auth / system / todo 等业务模块
│   │   └── <module>/   # entities / models / dto / controllers / services / repositories
│   └── main.ts
├── deploy/sql/         # 数据库初始化 SQL（手动导入）
├── test/               # 测试（unit/ 镜像 src 结构）
├── scripts/            # genEnvTypes
└── .env*               # 环境变量模板与本地配置
```

## 目录约定

### 分层

```text
src/
├── config/             # 配置 + 启动时 env 校验（config/validation.ts，zod）
├── common/             # 跨业务、无业务语义的框架能力
│   └── dto/            # PagerDto / OperatorDto
├── core/               # 基础设施，供所有模块注入
│   ├── database/       # TypeORM 模块、约束、BaseRepository、entities/base.entity.ts
│   ├── cache/          # Redis / CacheService / PubSub
│   ├── logger/         # stdout（ConsoleLogger）
│   ├── mailer/         # 邮件
│   ├── http-client/    # HttpModule 封装
│   └── core.module.ts
├── shared/             # 带业务语义的共享能力（pagination/permission）
└── modules/<module>/
    ├── entities/       # 该模块的 @Entity
    ├── models/         # 该模块的 Swagger / 响应模型
    ├── dto/            # 该模块的请求/响应 DTO
    ├── controllers/    # 只收参数、调用 service
    ├── services/       # 业务逻辑
    ├── repositories/   # 所有 ORM / SQL 查询
    └── x.module.ts
```

- 实体、模型、DTO 都跟随业务模块；`base.entity.ts` 在 `core/database/entities/`，通用 Pager/Operator DTO 在 `common/dto/`，通用响应模型在 `common/models/`；
- TypeORM 的实体加载规则是 `dist/modules/**/*.entity{.ts,.js}`。

### 仓库

- `core/database/repository/base.repository.ts` 提供 `BaseRepository`；
- 每个业务模块有 `repositories/xxx.repository.ts`，所有 ORM 查询、`createQueryBuilder`、raw SQL 都收在 Repository 内，Service 不再直接依赖 TypeORM `Repository`。

## 环境变量

`server/.env` 存放公共配置，`server/.env.development` 为本地开发配置（已 gitignore）。启动前至少需要：

```bash
cd server
cp .env.development.example .env.development
```

`JWT_SECRET`、`REFRESH_TOKEN_SECRET` 必须是至少 32 位的随机字符串，否则进程会拒绝启动。启动时 `config/validation.ts` 会校验 `APP_PORT`、`DB_*`、`REDIS_*`、JWT 密钥等必需变量。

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
    ├── config/{env,security.config}.spec.ts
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
