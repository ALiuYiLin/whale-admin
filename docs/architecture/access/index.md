<script>
import { Mermaid } from '../../.vitepress-react/components/Mermaid.tsx'
</script>

# access 模块

`access` 是认证与授权领域，拆分为四个同级包：

```text
packages/server-user
packages/server-rbac
packages/server-auth
packages/server-authorization
```

包之间保持单向依赖：

```text
server-user          -> server-rbac
server-rbac          -> server-authorization
server-auth          -> server-user / server-rbac / server-authorization
server-authorization -> server-contracts / server-db-core
```

## 0. 包职责

| 包 | 负责 | API |
| --- | --- | --- |
| `server-user` | 用户、部门、账户资料 | `/api/rbac/users`、`/api/rbac/depts` |
| `server-rbac` | 角色、菜单、权限目录、角色权限、数据规则 | `/api/rbac/roles`、`/api/rbac/menus`、`/api/rbac/permissions` |
| `server-auth` | 登录、登出、Token、验证码、JWT、当前账户、全局 Guard | `/api/auth/*`、`/api/account/*` |
| `server-authorization` | 权限快照、通配匹配、权限读取、`RbacGuard` | 无独立 API |

认证回答“你是谁”，授权回答“你能做什么”。

## 1. 总体结构

:::mermaid
flowchart TB
  subgraph Access["access 领域"]
    Auth["@whale-admin/server-auth<br/>登录 / Token / Guard"]
    User["@whale-admin/server-user<br/>用户 / 部门"]
    Rbac["@whale-admin/server-rbac<br/>角色 / 菜单 / 权限目录"]
    Authz["@whale-admin/server-authorization<br/>权限快照 / 通配匹配"]
  end

  Contracts["server-contracts<br/>RequirePermission / Principal"]
  Common["server-common"]
  DB["server-db-core"]
  Log["server-log<br/>登录日志 / 验证码日志"]
  Redis["Redis Principal"]

  Auth --> User
  Auth --> Rbac
  Auth --> Authz
  Auth --> Log
  User --> Rbac
  Rbac --> Authz
  Authz --> Contracts
  Auth --> Redis
  Auth --> Common
  User --> DB
  Rbac --> DB
:::

## 2. 宿主编排

宿主编排文件：

```text
server/src/modules/access/auth/
server/src/modules/access/permission/
```

`main.ts`：

```ts
whale.use(RbacExtension)
whale.use(LogExtension)
whale.use(DictExtension)
whale.use(createAuthExtension(authExtensionOptions))
whale.use(TodoExtension)
```

`createAuthExtension` 由 `@whale-admin/server-auth` 导出，内部注册全局 Guard：

```ts
providers: [
  { provide: APP_GUARD, useClass: JwtAuthGuard },
  { provide: APP_GUARD, useClass: RbacGuard },
]
```

`RbacExtension` 由 `@whale-admin/server-rbac` 导出，注册全局 `PermissionModule`：

```ts
module: PermissionModule.forRoot()
```

## 3. 认证链路

```text
Client
  -> JwtAuthGuard
  -> JWT 验签
  -> Redis MGET principal + token 状态
  -> 检查 status / passwordVersion / 单端登录
  -> request.user = { uid, roles, aud }
  -> RbacGuard
  -> 内存快照判断权限
```

Redis Key：

```text
auth:principal:{uid}
auth:token:{jti}:revoked
auth:token:{uid}            # 单端登录模式
```

Principal：

```json
{
  "uid": 1,
  "roles": ["admin"],
  "status": "active",
  "passwordVersion": "1",
  "tokenVersion": 0,
  "policyVersion": 1
}
```

请求期不查：

- 用户表；
- 角色表；
- access token 表；
- 权限 Redis 缓存。

缓存未命中时回源 DB 并回填；Redis 故障建议 fail-closed。

## 4. 授权链路

:::mermaid
sequenceDiagram
  participant C as Client
  participant J as JwtAuthGuard
  participant R as Redis
  participant G as RbacGuard
  participant S as AuthzSnapshotService

  C->>J: Bearer token
  J->>J: 验签
  J->>R: MGET principal + revocation
  R-->>J: principal
  J->>G: request.user.roles
  G->>S: getPermissions(roles)
  S-->>G: codes
  G-->>C: allow / 1102
:::

`RbacGuard`：

- `@Public` 放行；
- `@AllowAnon` 只要求登录；
- `@RequirePermission` 校验权限码；
- admin 角色直接放行；
- 其余角色使用内存快照展开角色继承后判断。

## 5. 角色资源权限

角色直接绑定资源权限码：

```http
PUT /api/rbac/roles/:id
{
  "codes": ["system:user:list", "system:user:create"]
}
```

权限事实源：

```text
iam_permission
iam_role_permission
```

菜单只负责导航：

```text
sys_menu
sys_role_menus
```

`sys_menu` 不再有 `permission` 字段；修改菜单不会触发权限同步。

## 6. 角色继承

`sys_role.parent_id` 表示父角色。

快照加载时构建：

```text
role -> parent role
role -> permission codes
```

请求时递归展开，使用 visited 集合防环。

## 7. 数据规则

数据规则表：

```text
iam_role_data_rule
```

管理接口：

```http
GET /api/rbac/roles/:id/data-rules
PUT /api/rbac/roles/:id/data-rules
```

当前已支持配置和管理，业务列表的行级 SQL 过滤尚未接入。

## 8. 权限目录

`PermissionModule` 启动时：

1. 同步扩展声明的权限到 `iam_permission`；
2. 加载 `AuthzSnapshotService`；
3. 角色/权限/数据规则变化后重载快照。

`PermissionSyncService` 不再扫描菜单权限。

## 9. 数据库设计

表结构、ER 图和字段说明见：

[access 数据库设计](./db.md)

## 10. 边界

- `server-auth` 不负责用户 CRUD、角色、菜单；
- `server-user` 只负责用户/部门，不反向依赖 auth；
- `server-rbac` 不 import user/auth 实现，用户角色关系通过 `sys_user_roles` 读取；
- `server-authorization` 只读角色/权限数据，不拥有业务表；
- 菜单不产生权限；
- Principal 是缓存，不是账户状态唯一事实源；
- 认证 Redis 仍用于黑名单、密码版本、单端登录；
- `param-config` 暂时随 rbac 放在同一包内。
