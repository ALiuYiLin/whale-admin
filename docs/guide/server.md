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
│   ├── modules/        # auth / system / tools / todo / netdisk 等业务模块
│   ├── config/         # app / database / redis / security / swagger / mailer / oss
│   ├── migrations/     # TypeORM 迁移
│   └── main.ts
├── deploy/sql/         # 初始化 SQL
├── scripts/            # genEnvTypes、resetScheduler
└── .env*               # 环境变量模板与本地配置
```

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

## 数据库迁移

```bash
pnpm migration:run      # 初始化 / 升级
pnpm migration:generate # 根据实体变更生成迁移
pnpm migration:revert   # 回滚最近一次
```

迁移脚本会读取 `deploy/sql/nest_admin.sql` 完成初始化，因此需要保证 MSSQL 连接串指向一个已创建的空库（默认 `nest_admin`）。

## 接口文档

启动后访问 `http://localhost:7001/api-docs`，JSON 为 `/api-docs/json`。

## 测试

```bash
pnpm --filter nest-admin test
```
