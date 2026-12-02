<script>
import { Mermaid } from '../.vitepress-react/components/Mermaid.tsx'
</script>

# 权限模块 rbac

`@whale-admin/server-access/rbac` 是**同级应用模块**，负责“你能做什么”，并管理用户、角色、部门、角色权限。

## 0. 模块定位

- 拥有 `/api/rbac/users`、`/api/rbac/roles`、`/api/rbac/depts`、`/api/rbac/permissions` 等 API；
- 负责用户管理、角色管理、部门管理、角色权限管理；
- 受保护接口使用 auth 的 `JwtAuthGuard`、`@RequirePermission`；
- 为 auth 提供角色/权限查询；
- 与 auth 同级、可以相互依赖。

```text
rbac 负责：用户 / 角色 / 部门 / 角色权限
auth 负责：登录 / 当前用户 / Guard
```

## 1. 数据模型

:::mermaid
erDiagram
  SYS_USER ||--o{ SYS_USER_ROLES : assigned
  SYS_ROLE ||--o{ SYS_USER_ROLES : has
  SYS_ROLE ||--o{ IAM_ROLE_PERMISSION : grants
  IAM_PERMISSION ||--o{ IAM_ROLE_PERMISSION : granted
  SYS_ROLE ||--o{ SYS_ROLE_MENUS : navigates
  SYS_MENU ||--o{ SYS_ROLE_MENUS : visible
:::

关键变化：

- `sys_menu` 只负责后台导航和权限选择 UI；
- 授权事实落到 `iam_role_permission`；
- 接口权限判断不再从菜单反查。

## 2. 权限解析

:::mermaid
flowchart LR
  User["当前用户"] --> UserRole["sys_user_roles"]
  UserRole --> Role["sys_role"]
  Role --> RolePerm["iam_role_permission"]
  RolePerm --> Perm["iam_permission.code"]
  Perm --> Guard["RbacGuard"]
:::

管理员角色直接拥有全部权限；普通角色只拥有 `iam_role_permission` 中绑定的权限。

## 3. 模块组成

:::mermaid
flowchart LR
  Controller["User / Role / Dept / Permission Controllers"] --> Service["PermissionService"]
  Service --> Repo["IamPermissionRepository"]
  Repo --> IamPerm["iam_permission"]
  Repo --> IamRolePerm["iam_role_permission"]

  Sync["PermissionSyncService"] --> Service
  Sync --> Extensions["WHALE_EXTENSIONS"]
  Sync --> MenuPort["RBAC_MENU_PORT"]
  Sync --> RolePort["RBAC_ROLE_PORT"]

  Guard["RbacGuard"] --> Checker["RBAC_CHECKER"]
  Guard --> Errors["RBAC_ERROR_FACTORY"]
:::

## 4. 启动同步

:::mermaid
sequenceDiagram
  participant Boot as Nest Bootstrap
  participant Sync as PermissionSyncService
  participant Ext as Extension Permissions
  participant Menu as RBAC_MENU_PORT
  participant Role as RBAC_ROLE_PORT
  participant DB as IAM Tables

  Boot->>Sync: onApplicationBootstrap()
  Sync->>Ext: 收集扩展 permissions
  Sync->>DB: 写入 iam_permission（source=extension）
  Sync->>Menu: 读取 sys_menu.permission
  Sync->>DB: 写入 iam_permission（source=menu）
  Sync->>Role: 读取角色菜单
  Sync->>DB: 重建 iam_role_permission
:::

同步时机：

- 应用启动；
- 角色创建 / 更新；
- 菜单创建 / 更新 / 删除。

## 5. 授权流程

:::mermaid
flowchart TD
  Request["请求"] --> Jwt["JwtAuthGuard"]
  Jwt --> Rbac["RbacGuard"]
  Rbac --> Public{"Public?"}
  Public -- 是 --> Allow["放行"]
  Public -- 否 --> User{"request.user?"}
  User -- 否 --> Unauthorized["1101"]
  User -- 是 --> Roles["读取数据库角色"]
  Roles --> AllowAnon{"AllowAnon?"}
  AllowAnon -- 是 --> Allow
  AllowAnon -- 否 --> Meta{"@RequirePermissions?"}
  Meta -- 否 --> Allow
  Meta -- 是 --> Admin{"admin 角色?"}
  Admin -- 是 --> Allow
  Admin -- 否 --> Codes["查询角色权限码"]
  Codes --> Check{"包含所需权限?"}
  Check -- 是 --> Allow
  Check -- 否 --> Forbidden["1102 无权限"]
:::

## 6. 模块注册

```ts
PermissionModule.forRoot({
  providers: permissionPortProviders,
})
```

包内注册：

- `PermissionController`；
- `PermissionService`；
- `PermissionSyncService`；
- IAM Entity / Repository；
- `RbacGuard` 所需的 `RBAC_CHECKER`、`RBAC_ERROR_FACTORY` 由宿主 providers 提供。

## 7. 扩展权限示例

Todo 扩展声明：

```ts
permissions: [
  {
    code: 'extension:todo:list',
    name: 'Todo 扩展示例列表',
    group: 'extension',
    audience: 'admin',
  },
]
```

接口使用：

```ts
@Get()
@RequirePermissions(TODO_PERMISSIONS.LIST)
list() {
  return this.service.list()
}
```

角色授权后：

```text
iam_role_permission
  role_id = 2
  permission_id = extension:todo:list 对应 ID
```

## 8. 与 auth 的关系

:::mermaid
flowchart LR
  Rbac["rbac<br/>用户 / 角色 / 部门 / 角色权限"]
  Auth["auth<br/>登录 / Guard / RequirePermission"]

  Rbac -- "受保护接口需要当前用户" --> Auth
  Auth -- "权限判断需要角色/权限" --> Rbac
:::

两者可以互相依赖，因为它们属于同一个认证授权域，而不是上下层。

## 9. 角色菜单与扩展权限

角色权限由两部分合并：

```text
菜单权限（menuIds 对应 sys_menu.permission）
  +
扩展权限（extraPermissionIds）
```

对应方法：

```ts
PermissionService.syncRolePermissions(
  roleId,
  menuIds,
  extraPermissionIds,
)
```

菜单变更不会清空扩展授权；显式传 `extraPermissionIds: []` 才会清空。

## 10. 设计边界

- rbac 包不直接依赖 `MenuEntity` / `RoleEntity`；
- 通过 `RBAC_MENU_PORT` / `RBAC_ROLE_PORT` 查询宿主数据；
- 后台角色表单仍用 `menuIds` 管理导航；
- 扩展权限使用独立的 `extraPermissionIds` 授权。
