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
│   ├── config/         # 配置（app/database/redis/security/swagger/mailer）+ env 校验
│   ├── common/         # 纯框架能力：adapters/constants/decorators/exceptions/filters/interceptors/middlewares/pipes/utils
│   ├── core/           # 基础设施：database/cache/logger/mailer/queue/event/http-client/helper
│   ├── shared/         # 业务共享：pagination/permission
│   ├── common/dto/     # 通用 DTO（Pager/Operator）
│   ├── modules/        # auth / system / file / todo 等业务模块
│   │   └── <module>/   # entities / models / dto / controllers / services / repositories
│   ├── socket/         # WebSocket 网关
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
│   ├── logger/         # Winston
│   ├── mailer/         # 邮件
│   ├── queue/          # Bull 根配置
│   ├── event/          # EventEmitter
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

### 仓库与队列

- `core/database/repository/base.repository.ts` 提供 `BaseRepository`；
- 每个业务模块有 `repositories/xxx.repository.ts`，所有 ORM 查询、`createQueryBuilder`、raw SQL 都收在 Repository 内，Service 不再直接依赖 TypeORM `Repository`；
- 队列根配置在 `core/queue/queue.module.ts`，任务队列的注册与 Job 定义在 `modules/system/task/`（`jobs/` 下为任务执行器）。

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
