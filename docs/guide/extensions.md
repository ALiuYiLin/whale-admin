# 后端扩展机制

第一阶段已经搭好「启动期扩展编排」骨架：业务包导出 `Extension`，应用启动前 `app.use()` 组装模块。

## 目录

```text
packages/
├── server-contracts/       # 扩展协议、权限定义、Principal
├── server-core/            # WhaleApplication / createWhaleApp
├── server-db-core/         # BaseRepository、迁移定义
├── server-db-mysql/        # MySQL DatabaseModule 骨架
├── server-db-postgres/     # PostgreSQL DatabaseModule 骨架
├── server-db-redis/        # Redis 连接模块
└── server-todo/            # Todo 扩展示例
```

后端包统一使用 `@whale-admin/server-*` 前缀，和前端包区分。

## 组装应用

```ts
// server/src/main.ts
import { createWhaleApp } from '@whale-admin/server-core'
import { TodoExtension } from '@whale-admin/server-todo'

const whale = createWhaleApp({
  baseModule: AppModule,
  adapter: fastifyApp,
  nestOptions: { bufferLogs: true, snapshot: true },
})

whale.use(TodoExtension)

const app = await whale.create<NestFastifyApplication>()
```

`use()` 必须在 `create()` 之前调用：Nest 的模块图需要在 `NestFactory.create` 时确定，不能对已经启动的应用动态挂 Controller。

## 扩展定义

```ts
// packages/server-todo/src/extension.ts
export const TodoExtension = defineExtension({
  name: 'todo',
  module: ExtensionTodoModule,
  prefix: 'extensions/todo',
  permissions: [
    { code: 'extension:todo:list', name: 'Todo 列表', group: 'extension', audience: 'admin' },
  ],
  adminMenus: [
    { path: '/extensions/todo', name: 'Todo 扩展示例', permission: 'extension:todo:list' },
  ],
})
```

- `module`：普通 Nest Module 或 DynamicModule；
- `permissions` / `adminMenus`：元数据，后续由 RBAC 同步；
- `prefix`：文档/调试信息，实际路由仍由 Controller 决定；
- `requires`：扩展依赖名称，启动时校验。

## Todo 扩展示例

安装依赖并构建后，登录后台即可访问：

```text
GET    /api/extensions/todo
POST   /api/extensions/todo        { "title": "..." }
PATCH  /api/extensions/todo/:id    { "completed": true }
DELETE /api/extensions/todo/:id
```

数据表为 `ext_todo`，实体与 Repository 都在 `packages/server-todo` 内，通过：

```ts
TypeOrmModule.forFeature([ExtensionTodoEntity])
```

注册；宿主开启 `autoLoadEntities: true`，因此扩展实体不需要写进宿主的实体清单。

## 新增一个后端扩展

1. 在 `packages/server-<name>/` 建包；
2. `package.json` 使用 `@whale-admin/server-<name>`，`main` 指向 `dist/index.js`；
3. 继承 `@whale-admin/server-db-core` 的 `BaseRepository`；
4. 导出 `defineExtension({...})`；
5. 在 `apps/*-api` 的启动文件里 `app.use(XXXExtension)`；
6. 运行 `pnpm build:server-packages` 后再构建/启动 server。

## 中间件

- 全局中间件：`app.useMiddleWares(RequestIdMiddleware)`；
- 扩展私有中间件：在扩展模块中实现 `NestModule.configure()`，或通过 `middlewares` 元数据由后续版本统一注册。

## 当前阶段边界

第一阶段只完成「包结构 + 启动器 + Todo 示例」：

- `server-auth` / `server-rbac` / `server-admin` / `server-member` 尚未拆包；
- 扩展的 `permissions`、`adminMenus` 还未同步到 IAM 表，也还未参与 Guard 判断；
- `server-db-mysql` / `server-db-postgres` 只有连接模块骨架，现有 server 仍使用原有 TypeORM 连接；
- RBAC 与后台菜单解耦在第二阶段完成。

这些会在后续阶段继续落地，扩展协议本身已经稳定。
