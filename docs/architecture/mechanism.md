# 后端扩展机制

第一、二、三阶段已经完成「启动期扩展编排 + IAM 权限同步 + 角色扩展权限管理」：业务包导出 `Extension`，应用启动前 `app.use()` 组装模块，启动时把扩展声明的权限同步到 IAM 表，后台角色表单可以单独授予扩展权限。

## 目录

```text
packages/
├── server-common/          # 常量、DTO、异常、工具、分页
├── server-contracts/       # 扩展协议、权限定义、Principal
├── server-core/            # WhaleApplication / createWhaleApp
├── server-access/          # auth + rbac
├── server-dict/            # 字典类型 / 字典项
├── server-log/             # 登录日志 / 验证码日志
├── server-db-core/         # BaseRepository、BaseEntity、约束
├── server-db-mysql/        # MySQL DatabaseModule 骨架
├── server-db-postgres/     # PostgreSQL DatabaseModule 骨架
├── server-db-redis/        # Redis 连接模块
└── server-todo/            # Todo 扩展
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

whale.use(createRbacExtension())
whale.use(createLogExtension())
whale.use(createDictExtension())
whale.use(createAuthExtension())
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
- `permissions`：启动时同步到 `iam_permission`，并由 `RequirePermissions` 参与 Guard 判断；
- `adminMenus`：后台导航元数据，后续同步到菜单/导航表；
- `prefix`：文档/调试信息，实际路由仍由 Controller 决定；
- `requires`：扩展依赖名称，启动时校验。

## Todo 扩展示例

安装依赖并构建后，登录后台即可访问。接口已使用 `@RequirePermissions`：

```ts
@Get()
@RequirePermissions(TODO_PERMISSIONS.LIST)
list() { ... }
```

```text
GET    /api/extensions/todo         extension:todo:list
POST   /api/extensions/todo         extension:todo:create
PATCH  /api/extensions/todo/:id     extension:todo:update
DELETE /api/extensions/todo/:id     extension:todo:delete
```

管理员角色默认放行；普通角色需要拥有对应权限码，否则返回业务错误 `1102`。

数据表为 `ext_todo`，实体与 Repository 都在 `packages/server-todo` 内，通过：

```ts
TypeOrmModule.forFeature([ExtensionTodoEntity])
```

注册；宿主开启 `autoLoadEntities: true`，因此扩展实体不需要写进宿主的实体清单。

## IAM 权限同步

第二阶段新增两张表：

```text
iam_permission          # 权限码定义：code / name / group_name / audience / source
iam_role_permission     # 角色-权限关系
```

启动时 `PermissionSyncService` 会执行：

1. 收集所有扩展的 `permissions`，写入 `iam_permission`（`source=extension`）；
2. 把 `sys_menu.permission` 中的权限码写入 IAM（`source=menu`）；
3. 根据 `sys_role_menus` 重建 `iam_role_permission`；
4. 角色新建/更新、菜单新建/更新/删除后，重新同步。

权限查询已经切换为：

```text
用户 -> 角色 -> iam_role_permission -> iam_permission.code
```

不再通过 `sys_menu` 反查权限。`sys_menu` 退回为后台导航与权限选择的 UI。

## 角色扩展权限

后台角色编辑弹窗新增「扩展权限」树：

- 菜单权限仍然通过 `menuIds` 管理导航；
- 扩展权限通过 `extraPermissionIds` 单独授予，例如 `extension:todo:list`；
- 后端合并「菜单权限 + 扩展权限」后写入 `iam_role_permission`；
- 菜单变化不会清空已授予的扩展权限。

相关接口：

```text
GET /api/system/permissions   # IAM 权限列表，前端筛选 source=extension
GET /api/system/roles/:id     # 返回 permissionIds 与 extraPermissionIds
PUT /api/system/roles/:id     # 接收 menuIds + extraPermissionIds
```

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

## 认证 / 授权运行时

运行时守卫与策略已经迁入包：

```text
server-auth
  - JwtStrategy
  - JwtAuthGuard

server-rbac
  - RbacGuard
```

宿主通过 token 提供领域适配：

```text
AUTH_STRATEGY_OPTIONS    JWT secret + audience
AUTH_PRINCIPAL_READER    用户/角色查询
AUTH_GUARD_RUNTIME       黑名单、密码版本、单端登录、白名单
AUTH_ERROR_FACTORY       登录错误
RBAC_CHECKER             角色/权限查询
RBAC_ERROR_FACTORY       无权限错误
```

### Admin / Client audience

配置：

```ini
AUTH_AUDIENCE = admin
```

- 登录签发的 JWT 包含 `aud`；
- `JwtStrategy` 校验 `payload.aud === AUTH_AUDIENCE`；
- 非当前端 token 返回 `1101 登录无效`；
- 权限查询带 `iam_permission.audience` 过滤；
- 未来 `apps/client-api` 使用 `AUTH_AUDIENCE=client` 即可复用同一套包。

## 当前阶段边界

已完成：

- `server-auth`：装饰器、JwtStrategy、JwtAuthGuard、AuthService、TokenService、CaptchaService、auth Controller/DTO/model、access/refresh token entity 与 repository；
- `server-rbac`：RequirePermissions、RbacGuard、PermissionService、PermissionSyncService、IAM 实体/Repository、PermissionController；
- auth 服务通过 `AuthUserPort` / `AuthRolePort` / `AuthMenuPort` / `AuthLoginLogPort` / `AuthCachePort` / `AuthTokenStorePort` / `AuthAccountPort` / `AuthMailPort` 与 server 领域解耦；
- rbac 服务通过 `RbacMenuPort` / `RbacRolePort` 与 server 菜单、角色解耦；
- JWT audience 校验与权限 audience 过滤。

仍未完成：

- `AuthModule` / `PermissionModule` 的 DI 组装仍在 `server/`，负责把领域端口和 TypeORM Repository 接起来；
- 尚未创建独立的 `apps/client-api`，客户端 audience 目前是配置与 token 层准备；
- 菜单权限仍通过 `menuIds` 选择，扩展权限通过独立的 `extraPermissionIds` 授予；
- `server-db-mysql` / `server-db-postgres` 只有连接模块骨架，现有 server 仍使用原有 TypeORM 连接；
- `server-admin` / `server-member` 尚未拆包。

这些会在后续阶段继续落地，扩展协议本身已经稳定。
