# 后端扩展机制

Whale Admin 通过 `defineExtension` + `createWhaleApp().use()` 在启动期组装模块。扩展可以携带 Nest Module、权限声明、后台菜单元数据，启动时由 `PermissionSyncService` 同步到 IAM 表。

## 1. 包结构

```text
packages/
├── server-common/          # 常量、DTO、异常、工具、分页、env
├── server-contracts/       # 扩展协议、权限定义、Principal
├── server-core/            # WhaleApplication / createWhaleApp
├── server-user/            # 用户 / 部门
├── server-rbac/            # 角色 / 菜单 / 权限目录 / 数据规则
├── server-auth/            # 登录 / Token / JWT / Guard
├── server-authorization/   # 权限快照 / 通配匹配
├── server-dict/            # 字典类型 / 字典项
├── server-log/             # 登录日志 / 验证码日志
├── server-db-core/         # BaseEntity、BaseRepository、约束
├── server-db-mysql/        # MySQL DatabaseModule
├── server-db-postgres/     # PostgreSQL DatabaseModule
├── server-db-redis/        # Redis 连接模块
└── server-todo/            # Todo 扩展
```

宿主装配目录：

```text
server/src/modules/access/
├── auth/                   # authExtensionOptions、JWT/Guard 运行时
└── permission/             # RbacHttpModule、权限端口
```

## 2. 组装应用

```ts
// server/src/main.ts
import { createWhaleApp } from '@whale-admin/server-core'
import { createAuthExtension } from '@whale-admin/server-auth'
import { RbacExtension } from '@whale-admin/server-rbac'
import { DictExtension } from '@whale-admin/server-dict'
import { LogExtension } from '@whale-admin/server-log'
import { TodoExtension } from '@whale-admin/server-todo'

import { authExtensionOptions } from '~/modules/access/auth/auth.extension-options'

const whale = createWhaleApp({
  baseModule: AppModule,
  adapter: fastifyApp,
  nestOptions: { bufferLogs: true, snapshot: true },
})

whale.use(RbacExtension)
whale.use(LogExtension)
whale.use(DictExtension)
whale.use(createAuthExtension(authExtensionOptions))
whale.use(TodoExtension)

const app = await whale.create<NestFastifyApplication>()
```

`use()` 必须在 `create()` 之前调用：Nest 模块图需要在 `NestFactory.create` 时确定，不能对已启动的应用动态挂 Controller。

## 3. 扩展定义

```ts
// packages/server-todo/src/extension.ts
export const TodoExtension = defineExtension({
  name: 'todo',
  module: ExtensionTodoModule,
  prefix: 'extensions/todo',
  permissions: [
    {
      code: 'extension:todo:list',
      name: 'Todo 列表',
    },
  ],
  adminMenus: [
    {
      path: '/extensions/todo',
      name: 'Todo 扩展示例',
      permission: 'extension:todo:list',
    },
  ],
})
```

字段：

| 字段 | 说明 |
| --- | --- |
| `name` | 扩展唯一名称，用于依赖校验与权限同步 |
| `module` | 普通 Nest Module 或 DynamicModule |
| `permissions` | 启动时同步到 `iam_permission` |
| `adminMenus` | 后台导航元数据 |
| `prefix` | 文档/调试用默认前缀，实际路由由 Controller 决定 |
| `requires` | 依赖的其他扩展名称 |
| `middlewares` | 扩展中间件声明 |

## 4. 当前扩展

| 扩展 | 位置 | Module | 说明 |
| --- | --- | --- | --- |
| `rbac` | `packages/server-rbac` | `PermissionModule.forRoot()` | IAM 权限、同步、权限 API |
| `log` | `packages/server-log` | `LogModule` | 登录/验证码日志 |
| `dict` | `packages/server-dict` | `DictModule` | 字典类型/字典项 |
| `auth` | `packages/server-auth` | `AuthModule.forRoot()` | 登录、JWT、全局 Guard |
| `todo` | `packages/server-todo` | `ExtensionTodoModule` | Todo 示例 |

Auth/RBAC 的扩展工厂由对应包导出；宿主只提供 `authExtensionOptions`（JWT 配置、Log 模块、端口 providers）。

## 5. IAM 权限同步

两张 IAM 表：

```text
iam_permission          # code / name / description / status
iam_role_permission     # 角色-权限关系
```

启动时 `PermissionSyncService` 会执行：

1. 收集所有扩展的 `permissions`，写入 `iam_permission`；
2. 角色-权限关系由角色授权接口直接维护；
3. 角色/权限/数据规则变化后重载 `AuthzSnapshotService`。

权限查询：

```text
用户 -> 角色 -> iam_role_permission -> iam_permission.code
```

`sys_menu` 只负责导航，不再产生权限。

## 6. 角色扩展权限

角色授权直接绑定资源权限码；菜单只负责导航，不再产生权限。数据规则通过独立接口管理。

相关接口：

```text
GET /api/rbac/permissions
GET /api/rbac/roles/:id
PUT /api/rbac/roles/:id
```

兼容路径 `/api/system/*` 仍然可用。

## 7. 认证 / 授权运行时

```text
server-user
  - UserService / DeptService

server-rbac
  - RoleService / MenuService / PermissionService
  - PermissionSyncService

server-authorization
  - AuthzSnapshotService
  - RbacGuard / 通配匹配

server-auth
  - JwtStrategy / JwtAuthGuard
  - AuthService / TokenService / CaptchaService
```

`AuthExtension` 内注册全局 Guard：

```ts
providers: [
  ...authSecurityProviders,
  ...authErrorProviders,
  { provide: APP_GUARD, useClass: JwtAuthGuard },
  { provide: APP_GUARD, useClass: RbacGuard },
]
```

`AuthSecurityService`、`AuthRuntimeService` 在 `server-auth` 包内，负责配置读取和 Principal 运行时。

因此 `AppModule` 不再注册 auth/rbac 的 Guard，其他扩展也不需要自己接 Guard。

宿主只需要提供：

```text
AUTH_SECURITY_OPTIONS     JWT/refresh 配置
AUTH_ROUTE_WHITELIST      路由白名单
AUTH_ERROR_FACTORY        登录错误
RBAC_ERROR_FACTORY        无权限错误
```

包内提供：

```text
AuthSecurityService       配置读取
AuthRuntimeService        Principal 缓存、黑名单、单端登录、白名单
RBAC_CHECKER              角色/权限查询
```

## 8. Admin / Client audience

```ini
AUTH_AUDIENCE = admin
```

- JWT 包含 `aud`；
- `JwtStrategy` 校验 `payload.aud === AUTH_AUDIENCE`；
- 非当前端 token 返回 `1101`；
- `iam_permission` 不再保存 audience，权限码本身由后端模块定义；
- 同一个 auth 模块可以通过配置服务 admin 或 client。

## 9. 新增后端扩展

1. 在 `packages/server-<name>/` 建包；
2. `package.json` 使用 `@whale-admin/server-<name>`，`main` 指向 `dist/index.js`；
3. 继承 `@whale-admin/server-db-core` 的 `BaseRepository`；
4. 导出 `defineExtension({...})`；
5. 在 `server/src/main.ts` 中 `whale.use(XXXExtension)`；
6. 运行 `pnpm build:server-packages` 后再构建/启动 server。

## 10. 当前边界

已完成：

- `server-user` 负责用户/部门，`server-rbac` 负责角色/菜单/权限，`server-auth` 负责登录/Token，`server-authorization` 负责快照；
- 包依赖单向：`server-auth -> user/rbac/authorization`、`server-user -> rbac -> authorization`；
- dict/log 已拆为独立包；
- Todo 只依赖 contracts + db-core；
- `/api/rbac/*`、`/api/dict/*`、`/api/log/*` 已启用，旧路径保留；
- 邮件模块已移除；
- 全局 Guard 由 AuthExtension 注册。

后续可做：

- `param-config` 从 rbac 拆成独立系统模块；
- 独立 `apps/client-api`；
- `server-db-mysql` / `server-db-postgres` 与现有 TypeORM 连接完全切换；
- 更细的依赖检查规则。
