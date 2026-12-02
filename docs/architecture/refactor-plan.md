<script>
import { Mermaid } from '../.vitepress-react/components/Mermaid.tsx'
</script>

# 重构方案

> 状态：P0-P6 已实施（2026-12-02）。\n>\n> 实施时补充了 P0.5：新增 server-common，把 constants/decorators/dto/exceptions/utils/pipes/pagination/env 下沉；否则 RBAC 领域无法脱离 ~ 别名迁入包。最终保留 log/mail/cache/token 四类基础设施端口，其余领域端口已删除。

## 1. 目标

模块化单体，模块即应用切片：

- 每个可请求 API 归属一个模块；
- `auth`、`rbac`、`todo` 是同级应用模块；
- `auth` 与 `rbac` 可以相互依赖；
- `todo` 不区分 admin/client，只提供 API 与权限字段；
- `main.ts` 只是组合根，不是应用层；
- 共享库只提供基础设施，不反向依赖业务模块。

目标模块关系：

:::mermaid
flowchart TB
  subgraph App["组合根"]
    Bootstrap["apps/admin-api/main.ts"]
  end

  subgraph Access["认证授权域"]
    Auth["AuthModule<br/>登录 / Token / Guard"]
    Rbac["RbacModule<br/>用户 / 角色 / 部门 / 权限"]
  end

  subgraph Biz["业务模块"]
    Todo["TodoModule<br/>Todo API / 权限字段"]
    Blog["BlogModule<br/>未来"]
  end

  subgraph Shared["共享库"]
    Contracts["server-contracts"]
    Db["server-db-*"]
    Core["server-core"]
  end

  Bootstrap --> Auth
  Bootstrap --> Rbac
  Bootstrap --> Todo
  Bootstrap --> Blog

  Auth <--> Rbac
  Todo --> Contracts
  Todo --> Db
  Auth --> Contracts
  Rbac --> Contracts
  Auth --> Db
  Rbac --> Db
  Auth --> Core
  Rbac --> Core
:::

## 2. 包结构建议

### 推荐：auth + rbac 放在同一个 access 包

因为 auth 和 rbac 需要相互 import，如果拆成两个 npm 包会形成包级循环：

```text
server-auth -> server-rbac -> server-auth
```

更合理的方式是：

```text
packages/
├── server-contracts/
├── server-core/
├── server-db-core/
├── server-db-mysql/
├── server-db-postgres/
├── server-db-redis/
├── server-access/
│   └── src/
│       ├── auth/
│       │   ├── auth.module.ts
│       │   ├── controllers/
│       │   ├── services/
│       │   ├── guards/
│       │   ├── entities/
│       │   └── repositories/
│       ├── rbac/
│       │   ├── rbac.module.ts
│       │   ├── user/
│       │   ├── role/
│       │   ├── dept/
│       │   ├── menu/
│       │   └── permission/
│       └── index.ts
└── server-todo/
```

包导出：

```json
{
  "name": "@whale-admin/server-access",
  "exports": {
    ".": "./dist/index.js",
    "./auth": "./dist/auth/index.js",
    "./rbac": "./dist/rbac/index.js",
    "./contracts": "./dist/contracts/index.js"
  }
}
```

这样：

- `auth` 和 `rbac` 在同一个包内，可以**直接相互 import**；
- 不会形成 package.json 循环；
- Todo 只依赖 `@whale-admin/server-access/contracts` 或 `server-contracts`；
- 应用只依赖 `server-access`，不关心内部 auth/rbac 的拆分。

### 备选：保持两个独立包

如果必须保留：

```text
@whale-admin/server-auth
@whale-admin/server-rbac
```

则只能保持单向依赖：

```text
server-auth -> server-rbac
```

RBAC 不 import auth 实现，只依赖 `server-contracts` 中的：

- `Principal`
- `AuthUserInfo`
- `@RequirePermission`
- `Public` / `AllowAnon`

RBAC 的受保护接口依赖 AppModule 注册的全局 Guard，而不是 import auth 的 Guard 类。

这两个方案都优于“为一个循环再造一层应用层”。

## 3. 目标依赖图

:::mermaid
flowchart BT
  Contracts["server-contracts"]
  Access["server-access<br/>auth + rbac"]
  Todo["server-todo"]
  Db["server-db-*"]
  Core["server-core"]
  App["apps/admin-api"]

  Access --> Contracts
  Access --> Db
  Access --> Core
  Todo --> Contracts
  Todo --> Db
  App --> Access
  App --> Todo
:::

允许的方向：

```text
server-access -> server-contracts
server-access -> server-db-*
server-access -> server-core
server-todo   -> server-contracts
server-todo   -> server-db-*
apps         -> server-access / server-todo
```

禁止：

```text
server-access -> apps
server-todo   -> server-access/auth
server-todo   -> server-access/rbac
server-db-*   -> 业务模块
```

## 4. API 归属迁移

### auth

保留：

```text
/api/auth/login
/api/auth/logout
/api/auth/captcha
/api/auth/email
/api/account/*
```

职责：

- 登录、Token、验证码；
- JWT Guard；
- `@RequirePermission` 执行；
- audience 校验；
- 当前用户上下文。

### rbac

从 `server/src/modules` 移入 `server-access/rbac`：

```text
/api/system/users      -> /api/rbac/users
/api/system/roles      -> /api/rbac/roles
/api/system/depts      -> /api/rbac/depts
/api/system/menus      -> /api/rbac/menus
/api/system/permissions -> /api/rbac/permissions
```

职责：

- 用户管理；
- 角色管理；
- 部门管理；
- 菜单导航；
- 角色权限关系；
- 为 auth 提供用户、角色、权限查询。

### todo

```text
/api/extensions/todo
```

或业务化后：

```text
/api/todo
```

职责：

- Todo CRUD；
- 声明 `extension:todo:list/create/update/delete`；
- 不判断 admin/client；
- 由权限和 audience 决定访问。

### 不迁移的模块

```text
/api/system/log/*        登录日志、验证码日志
/api/system/dict-*       字典
/api/system/param-config 参数配置
/api/health/*            健康检查
```

这些属于审计、配置、运维模块，不属于 auth/rbac。

后续可以形成：

```text
server-audit
server-system
server-health
```

但不在本次重构第一步处理。

## 5. 重构步骤

:::mermaid
flowchart LR
  P0["P0<br/>契约下沉"] --> P1["P1<br/>创建 server-access"]
  P1 --> P2["P2<br/>RBAC 领域迁入"]
  P2 --> P3["P3<br/>Auth 直接依赖 RBAC"]
  P3 --> P4["P4<br/>删除领域端口"]
  P4 --> P5["P5<br/>路由与前端迁移"]
  P5 --> P6["P6<br/>清理与依赖检查"]
:::

### P0：契约下沉

目标：让 auth/rbac 都不依赖对方实现也能共享元数据。

移动：

```text
Public
AllowAnon
RequirePermission
Principal / AuthUserInfo
PERMISSION_KEY
PUBLIC_KEY
ALLOW_ANON_KEY
RESOURCE_KEY
```

到：

```text
packages/server-contracts/src/access/
```

之后：

```text
server-access/auth -> server-contracts
server-access/rbac -> server-contracts
server-todo        -> server-contracts
```

### P1：创建 `server-access`

把现有：

```text
packages/server-auth
packages/server-rbac
```

合并为：

```text
packages/server-access/src/auth
packages/server-access/src/rbac
```

调整：

- `package.json` 的 `exports`；
- 根 `build:server-packages`；
- `server/package.json` 依赖；
- `createAuthModule` / `PermissionModule` 的导入路径。

这一阶段保持行为不变，只移动文件。

### P2：RBAC 领域迁入

从 server 移入 `server-access/rbac`：

```text
server/src/modules/user
server/src/modules/system/role
server/src/modules/system/dept
server/src/modules/system/menu
server/src/modules/system/permission
```

包括：

- controllers；
- services；
- repositories；
- entities；
- DTOs；
- models。

需要处理：

- `UserEntity` 与 `RoleEntity` 关系；
- `RoleEntity` 与 `MenuEntity` 关系；
- `MenuEntity` 与 `RoleEntity` 循环引用；
- Role/Menu 的 `forwardRef` 是否仍然需要；
- `PermissionService` 对菜单/角色的端口是否改成直接 Repository。

目标：

```text
rbac
  user/
  role/
  dept/
  menu/
  permission/
```

### P3：Auth 直接依赖 RBAC

Auth 包内直接 import：

```ts
import { UserService } from '../rbac/user/user.service'
import { RoleService } from '../rbac/role/role.service'
import { PermissionService } from '../rbac/permission/permission.service'
```

删除：

```text
AUTH_USER_PORT
AUTH_ACCOUNT_PORT
AUTH_ROLE_PORT
AUTH_MENU_PORT
AUTH_LOGIN_LOG_PORT
AUTH_CAPTCHA_LOG_PORT
```

这些端口的宿主适配器也一并删除。

Auth 只保留真正的基础设施边界：

```text
AUTH_CACHE_PORT
AUTH_MAIL_PORT
AUTH_TOKEN_STORE_PORT
```

或者进一步直接依赖 Redis/Mailer/Token Repository。

AuthService 登录流程变为：

```text
AuthService
  -> UserService.findByUsername
  -> RoleService.getRoleIdsByUser / getRoleValues
  -> PermissionService.getPermissions
  -> TokenService
```

不再经过 server 的 `auth-port.providers.ts`。

### P4：RBAC 使用 Auth Guard

RBAC Controller 使用：

```ts
@RequirePermission('rbac:user:list')
```

装饰器来自 `server-contracts`，不是 auth 实现。

RBAC 不直接 import `JwtAuthGuard`，依靠 AppModule 注册的全局 Guard：

```ts
{ provide: APP_GUARD, useClass: JwtAuthGuard }
{ provide: APP_GUARD, useClass: PermissionGuard }
```

这样 RBAC 对 auth 的依赖只存在于运行时组合，不形成源码循环。

如果希望 RBAC 显式 import auth：

- 因为在同一个 `server-access` 包内，可以 import；
- Nest Module 之间可以用 `forwardRef`；
- 但仍建议 Guard 全局注册，避免每个模块重复。

### P5：路由与前端迁移

先新增 RBAC 路由：

```text
/api/rbac/users
/api/rbac/roles
/api/rbac/depts
/api/rbac/menus
/api/rbac/permissions
```

过渡期保留旧路由：

```text
/api/system/users
/api/system/roles
/api/system/depts
/api/system/menus
/api/system/permissions
```

两种方式：

1. 控制器同时声明两个 `@Controller` 路径；
2. 用 RouterModule 注册 alias；
3. 或者前端切换完成后删除旧路由。

前端需要同步：

- `web/src/api/backend/api/systemUser.ts`
- `systemRole.ts`
- `systemMenu.ts`
- `systemDept.ts`
- 权限码列表
- 菜单管理中的 path

### P6：清理

删除：

```text
packages/server-auth
packages/server-rbac
server/src/modules/auth
server/src/modules/user
server/src/modules/system/role
server/src/modules/system/dept
server/src/modules/system/menu
server/src/modules/system/permission
```

保留：

```text
server/src/modules/system/log
server/src/modules/system/dict-*
server/src/modules/system/param-config
server/src/modules/health
```

后续再拆成独立模块。

## 6. 目标包依赖

```text
server-contracts
  ↑
server-core
  ↑
server-db-core
  ↑
server-access
  ├── auth
  └── rbac
  ↑
apps/admin-api

server-todo
  -> server-contracts
  -> server-db-core
```

`server-access` 内部：

```text
auth -> rbac
rbac -> contracts
auth -> contracts
```

这是**包内模块依赖**，不是包循环。

如果单独发包：

```text
server-auth -> server-rbac
server-rbac -> server-contracts
```

仍然可以保持无包环。

## 7. 模块内部依赖

### auth

```text
AuthController
  -> AuthService
  -> TokenService
  -> CaptchaService

AuthService
  -> UserService
  -> RoleService
  -> PermissionService
  -> TokenService

JwtAuthGuard
  -> PrincipalReader
  -> AuthCache

PermissionGuard
  -> PermissionService
```

### rbac

```text
UserController -> UserService -> UserRepository -> UserEntity
RoleController -> RoleService -> RoleRepository -> RoleEntity
DeptController -> DeptService -> DeptRepository -> DeptEntity
MenuController -> MenuService -> MenuRepository -> MenuEntity
PermissionController -> PermissionService -> IamPermissionRepository
```

Role/Menu 的关系：

```text
RoleService -> RoleRepository -> MenuEntity
MenuService -> RoleService
```

如果 RoleRepository 直接查 MenuEntity，可以移除 RoleModule/MenuModule 的 `forwardRef`。

### todo

```text
TodoController
  -> TodoService
  -> TodoRepository
  -> ExtTodoEntity
```

权限：

```ts
@RequirePermission(TODO_PERMISSIONS.LIST)
```

## 8. 测试与验收

### 编译

```bash
pnpm build:server-packages
pnpm server:build
```

### 行为

- 登录：`POST /api/auth/login`
- 当前用户：`GET /api/account/profile`
- 权限：`GET /api/account/permissions`
- 用户/角色/部门：`/api/rbac/*`
- Todo：`/api/extensions/todo` 或 `/api/todo`
- audience：client token 访问 admin API 返回 `1101`
- 普通角色无权限返回 `1102`

### 依赖检查

引入 `dependency-cruiser`：

```text
server-access 不能 import apps
server-todo 不能 import server-access/auth
server-todo 不能 import server-access/rbac
packages 不能 import server/src
禁止 package 循环
```

## 9. 风险

| 风险 | 处理 |
| --- | --- |
| RBAC 迁移涉及大量实体关系 | 分阶段移动，先 service/repository，再 controller |
| Role/Menu 双向关系 | RoleRepository 直接查 MenuEntity，去掉 forwardRef |
| 前端 API 路径变化 | 保留 `/api/system/*` 过渡别名 |
| auth/rbac 循环 | 合并到 `server-access` 包，包内允许，包外无环 |
| 权限同步依赖启动顺序 | RBAC module 先初始化，auth guard 全局注册 |
| 已有 token 的 audience | 重新登录或迁移 token |

## 10. 完成标准

- [ ] `server-access` 包含 auth + rbac；
- [ ] `server-todo` 只依赖 contracts/db；
- [ ] 每个 API 都有归属模块；
- [ ] auth 直接依赖 rbac，不再需要 6 个领域端口；
- [ ] RBAC 用户/角色/部门/菜单/权限都在 `server-access/rbac`；
- [ ] `forwardRef` 只允许出现在 access 内部；
- [ ] 旧 `/api/system/*` 路径有过渡方案；
- [ ] 依赖图无 package 循环；
- [ ] 登录、权限、Todo、audience 测试通过。
