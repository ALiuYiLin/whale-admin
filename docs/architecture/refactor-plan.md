<script>
import { Mermaid } from '../.vitepress-react/components/Mermaid.tsx'
</script>

# 重构记录

> 状态：已完成（2026-12-02）。本文记录从“server 内聚合模块 + 独立 auth/rbac 包”到当前模块化结构的实际实施结果。

## 1. 目标

- 每个可请求 API 归属一个模块；
- `auth`、`rbac`、`dict`、`log`、`todo` 为同级应用模块；
- `auth` 直接依赖 `rbac` 的用户/角色/菜单能力；
- `rbac` 使用 contracts 与全局 Guard，不反向 import auth 实现；
- `main.ts` 作为组合根，通过 `whale.use()` 选择模块；
- 共享库不反向依赖业务模块。

## 2. 最终结构

:::mermaid
flowchart TB
  Main["main.ts"] --> RbacExt["createRbacExtension"]
  Main --> LogExt["createLogExtension"]
  Main --> DictExt["createDictExtension"]
  Main --> AuthExt["createAuthExtension"]
  Main --> Todo["TodoExtension"]

  RbacExt --> Rbac["server-access/rbac"]
  AuthExt --> Auth["server-access/auth"]
  Auth --> Rbac
  LogExt --> Log["server-log"]
  DictExt --> Dict["server-dict"]
  Todo --> TodoPkg["server-todo"]

  Auth --> Common["server-common / contracts / db-core"]
  Rbac --> Common
  Dict --> Common
  Log --> Common
  Todo --> Common
:::

```text
packages/
├── server-common/
├── server-contracts/
├── server-core/
├── server-access/
│   ├── auth/
│   └── rbac/
│       ├── user/
│       ├── role/
│       ├── dept/
│       ├── menu/
│       ├── permission/
│       ├── param-config/
│       └── shared/permission/
├── server-dict/
├── server-log/
├── server-todo/
└── server-db-*
```

宿主装配：

```text
server/src/modules/access/auth/
server/src/modules/access/permission/
```

## 3. 阶段

:::mermaid
flowchart LR
  P0["P0<br/>契约下沉"] --> P05["P0.5<br/>common/db 下沉"]
  P05 --> P1["P1<br/>server-access"]
  P1 --> P2["P2<br/>RBAC 领域迁入"]
  P2 --> P3["P3<br/>Auth 直接依赖 RBAC"]
  P3 --> P4["P4<br/>Todo 独立"]
  P4 --> P5["P5<br/>路由迁移"]
  P5 --> P6["P6<br/>清理与验证"]
:::

### P0：访问契约下沉

移动到 `server-contracts`：

- `Public`
- `AllowAnon`
- `RequirePermission` / `RequirePermissions`
- `AuthUser`
- `AuthUserInfo` / `AccessAudience`
- `PUBLIC_KEY` / `PERMISSION_KEY` / `RESOURCE_KEY`
- `Roles`

结果：rbac 不再依赖 auth 包。

### P0.5：common / db 下沉

原计划没有包含这一步，但实际执行 P2 时必须先完成：

- `server-common`：constants、decorators、dto、exceptions、models、pipes、utils、pagination、env；
- `server-db-core`：`BaseEntity`、`BaseRepository`、唯一性约束。

否则 user/role/dept/menu 无法脱离 server 的 `~` 别名。

### P1：创建 server-access

合并：

```text
packages/server-auth
packages/server-rbac
```

为：

```text
packages/server-access/src/auth
packages/server-access/src/rbac
```

auth 与 rbac 保留为两个 Nest 模块，但在同一个包内，允许直接 import。

### P2：RBAC 领域迁入

移动到 `server-access/rbac`：

- user
- role
- dept
- menu
- permission
- param-config
- shared/permission

删除 server 本地旧模块。

### P3：Auth 直接依赖 RBAC

`AuthService` 直接注入：

```text
UserService
RoleService
MenuService
TokenService
```

删除领域端口：

```text
AUTH_USER_PORT
AUTH_ACCOUNT_PORT
AUTH_ROLE_PORT
AUTH_MENU_PORT
```

`AUTH_LOGIN_LOG_PORT` / `AUTH_CAPTCHA_LOG_PORT` 保留为日志基础设施端口，`AUTH_MAIL_PORT` 随邮件模块删除。

保留基础设施端口：

```text
AUTH_LOGIN_LOG_PORT
AUTH_CAPTCHA_LOG_PORT
AUTH_CACHE_PORT
AUTH_TOKEN_STORE_PORT
```

### P4：Todo 独立

`server-todo` 只依赖：

```text
server-contracts
server-db-core
```

通过 `TodoExtension` 注册。

### P5：路由迁移

新增：

```text
/api/rbac/*
/api/dict/*
/api/log/*
```

保留：

```text
/api/system/users
/api/system/roles
/api/system/depts
/api/system/menus
/api/system/permissions
/api/system/dict-*
/api/system/log/*
```

### P6：清理

已删除：

- `packages/server-auth`
- `packages/server-rbac`
- `server/src/modules/user`
- `server/src/modules/system/role`
- `server/src/modules/system/dept`
- `server/src/modules/system/menu`
- `server/src/modules/system/param-config`
- `server/src/modules/todo`
- `server/src/core/mailer`
- `ResourceGuard` / `@Resource`
- 邮件配置、模板、SMTP 环境变量、Web `authEmail` API

## 4. 关键决策

### auth + rbac 同包

两个模块需要相互协作：

```text
auth -> rbac UserService / RoleService / MenuService
rbac -> contracts 装饰器
```

如果拆成两个 npm 包，直接 import 会形成包循环。因此放在 `server-access` 内，保持模块边界而不制造包级循环。

### Guard 归属

AuthExtension 注册：

```ts
{ provide: APP_GUARD, useClass: JwtAuthGuard }
{ provide: APP_GUARD, useClass: RbacGuard }
```

AppModule 不再持有 auth/rbac Guard。

### 兼容路由

所有迁移模块保留旧 `/api/system/*` 路径，前端可以逐步切换。

## 5. 验证

- `pnpm lint` ✅
- `pnpm --filter nest-admin test` ✅ 77 tests
- `pnpm build` ✅
- 登录 ✅
- `/api/account/permissions` ✅ 43 条
- `/api/rbac/users`、`/api/system/users` ✅
- `/api/dict/types`、`/api/system/dict-type` ✅
- `/api/log/login/list`、`/api/system/log/login/list` ✅
- `/api/extensions/todo` ✅
- 未登录访问受保护接口返回 `1101` ✅

## 6. 后续

- `param-config` 从 rbac 拆成独立系统模块；
- 独立 `apps/client-api`；
- 完全切换到 `server-db-mysql` / `server-db-postgres` 连接包；
- 增加 dependency-cruiser 规则，禁止包反向依赖 server；
- 前端逐步从 `/api/system/*` 切到新路径。
