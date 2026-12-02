<script>
import { Mermaid } from '../.vitepress-react/components/Mermaid.tsx'
</script>

# 权限模块 rbac

`rbac` 位于：

```text
packages/server-access/src/rbac
```

它是 `server-access` 包内的一个应用模块，负责“你能做什么”，管理用户、角色、部门、菜单和角色权限。

## 0. 模块定位

- 拥有 `/api/rbac/users`、`/api/rbac/roles`、`/api/rbac/depts`、`/api/rbac/menus`、`/api/rbac/permissions`；
- 负责用户管理、角色管理、部门管理、菜单导航、角色权限关系；
- 为 auth 提供 `UserService`、`RoleService`、`MenuService`；
- 受保护接口使用 `@RequirePermission`；
- 全局 Guard 由 AuthExtension 注册，rbac 不 import auth 的 Guard 实现。

## 1. 目录结构

```text
packages/server-access/src/rbac/
├── user/
├── role/
├── dept/
├── menu/
├── param-config/
├── controllers/permission.controller.ts
├── entities/
│   ├── iam-permission.entity.ts
│   └── iam-role-permission.entity.ts
├── permission.service.ts
├── permission-sync.service.ts
├── permission.module.ts
├── rbac.guard.ts
├── rbac.ports.ts
└── shared/permission/
```

宿主侧：

```text
server/src/modules/access/permission/
├── rbac.module.ts              # RbacHttpModule
├── permission.extension.ts     # createRbacExtension
└── permission-port.providers.ts
```

## 2. API

| 方法 | 新路径 | 兼容路径 |
| --- | --- | --- |
| GET | `/api/rbac/users` | `/api/system/users` |
| GET | `/api/rbac/roles` | `/api/system/roles` |
| GET | `/api/rbac/depts` | `/api/system/depts` |
| GET | `/api/rbac/menus` | `/api/system/menus` |
| GET | `/api/rbac/permissions` | `/api/system/permissions` |

`RbacHttpModule` 负责把用户/角色/部门/菜单/参数配置模块接起来；`PermissionModule` 由 `createRbacExtension()` 注册为全局模块。

## 3. 数据模型

:::mermaid
erDiagram
  SYS_USER ||--o{ SYS_USER_ROLES : assigned
  SYS_ROLE ||--o{ SYS_USER_ROLES : has
  SYS_ROLE ||--o{ IAM_ROLE_PERMISSION : grants
  IAM_PERMISSION ||--o{ IAM_ROLE_PERMISSION : granted
  SYS_ROLE ||--o{ SYS_ROLE_MENUS : navigates
  SYS_MENU ||--o{ SYS_ROLE_MENUS : visible
:::

关键点：

- `sys_menu` 只负责后台导航和权限选择 UI；
- 授权事实落在 `iam_role_permission`；
- 接口权限判断不再从菜单反查；
- `iam_permission` 是权限码定义表，包含 `audience` 和 `source`。

## 4. 权限解析

:::mermaid
flowchart LR
  User["当前用户"] --> UserRole["sys_user_roles"]
  UserRole --> Role["sys_role"]
  Role --> RolePerm["iam_role_permission"]
  RolePerm --> Perm["iam_permission.code"]
  Perm --> Guard["RbacGuard"]
:::

管理员角色直接拥有全部权限；普通角色只拥有 `iam_role_permission` 中绑定的权限。

## 5. 模块组成

:::mermaid
flowchart LR
  Controller["User / Role / Dept / Menu / Permission Controllers"] --> Service["各领域 Service"]
  Service --> Repo["Repository"]
  Repo --> DB["sys_* / iam_*"]

  Sync["PermissionSyncService"] --> PermissionService["PermissionService"]
  Sync --> Extensions["WHALE_EXTENSIONS"]
  Sync --> Snapshot["AuthzSnapshotService"]

  Guard["RbacGuard"] --> Checker["RBAC_CHECKER"]
  Checker --> Snapshot
  Guard --> Errors["RBAC_ERROR_FACTORY"]
:::

`PermissionModule` 内部注册：

- `PermissionController`；
- `PermissionService`；
- `PermissionSyncService`；
- `AuthzSnapshotService`；
- `RoleDataRuleService`；
- IAM Entity / Repository。

## 6. 启动同步

:::mermaid
sequenceDiagram
  participant Boot as Nest Bootstrap
  participant Sync as PermissionSyncService
  participant Ext as Extension Permissions
  participant DB as IAM Tables
  participant Snap as AuthzSnapshotService

  Boot->>Sync: onApplicationBootstrap()
  Sync->>Ext: 收集扩展 permissions
  Sync->>DB: 写入 iam_permission（source=extension）
  Sync->>Snap: reload()
  Snap->>DB: 读取角色/角色权限/数据规则
:::

同步时机：

- 应用启动；
- 角色创建 / 更新 / 删除；
- 角色权限变化；
- 角色继承或状态变化；
- 数据规则变化。

菜单变化不再触发权限同步。

## 7. 授权流程

:::mermaid
flowchart TD
  Request["请求"] --> Jwt["JwtAuthGuard"]
  Jwt --> Rbac["RbacGuard"]
  Rbac --> Public{"Public?"}
  Public -- 是 --> Allow["放行"]
  Public -- 否 --> User{"request.user?"}
  User -- 否 --> Unauthorized["1101"]
  User -- 是 --> Roles["principal.roles"]
  Roles --> AllowAnon{"AllowAnon?"}
  AllowAnon -- 是 --> Allow
  AllowAnon -- 否 --> Meta{"@RequirePermission?"}
  Meta -- 否 --> Allow
  Meta -- 是 --> Admin{"admin 角色?"}
  Admin -- 是 --> Allow
  Admin -- 否 --> Codes["查询角色权限码"]
  Codes --> Check{"包含所需权限?"}
  Check -- 是 --> Allow
  Check -- 否 --> Forbidden["1102 无权限"]
:::

## 8. 注册方式

`RbacHttpModule` 在 AppModule 中注册业务路由：

```ts
@Module({
  imports: [UserModule, RoleModule, MenuModule, DeptModule, ParamConfigModule],
})
export class RbacHttpModule {}
```

`PermissionModule` 通过扩展注册：

```ts
export function createRbacExtension() {
  return defineExtension({
    name: 'rbac',
    module: PermissionModule.forRoot(),
  })
}
```

`main.ts`：

```ts
whale.use(createRbacExtension())
```

## 9. 与 auth 的关系

:::mermaid
flowchart LR
  Auth["auth<br/>登录 / Token / Guard"]
  Rbac["rbac<br/>用户 / 角色 / 部门 / 权限"]
  Contracts["server-contracts<br/>RequirePermission / Principal"]

  Auth -- "UserService / RoleService / MenuService" --> Rbac
  Rbac -- "权限装饰器 / 类型" --> Contracts
  Auth -- "注册全局 Guard" --> Rbac
:::

- auth 依赖 rbac 的查询服务；
- rbac 使用 contracts 的权限装饰器；
- rbac 不需要 import auth 实现；
- 两者在同一个 `server-access` 包内，避免包级循环。

## 10. 角色授权

角色直接绑定资源权限码：

```http
PUT /api/rbac/roles/:id
{
  "codes": ["system:user:list", "system:user:create"]
}
```

`sys_menu` 不再有 `permission` 字段；角色菜单只用于导航。

数据规则：

```http
GET /api/rbac/roles/:id/data-rules
PUT /api/rbac/roles/:id/data-rules
```

数据规则表已接入管理 API，业务列表的行级过滤尚未启用。

## 11. 内存权限快照

`PermissionModule` 注册 `AuthzSnapshotService`：

```text
sys_role(parent_id)
  -> 角色继承
iam_role_permission
  -> role -> code
iam_role_data_rule
  -> role -> data rule
```

请求期由 `RbacGuard` 使用 principal.roles + snapshot 计算权限，不查 Redis 权限缓存，也不重复查角色表。

## 12. 设计边界

- rbac 拥有用户、角色、部门、菜单、权限；
- `param-config` 暂时随 rbac 放在同一包内，后续可拆为独立系统模块；
- 菜单只负责导航，不产生权限；
- 角色授权只提交权限码；
- 兼容路径 `/api/system/*` 在过渡期保留。
