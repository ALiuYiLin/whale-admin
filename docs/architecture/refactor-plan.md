<script>
import { Mermaid } from '../.vitepress-react/components/Mermaid.tsx'
</script>

# RBAC 重构方案

> 状态：目标方案，尚未实施。
>
> 目标：菜单只负责导航，角色直接绑定资源权限；功能权限使用 Casbin 内存快照，数据权限使用 PBAC；ESA KV 只做边缘只读投影，不作为授权事实源。

## 1. 当前问题

### 1.1 菜单与权限耦合

现有链路：

```text
sys_menu.permission
  -> iam_permission(source=menu)
  -> sys_role_menus
  -> iam_role_permission
```

角色保存权限时：

```text
menuIds + extraPermissionIds
  -> syncRolePermissions
  -> iam_role_permission
```

这导致：

- 菜单既是导航，又是权限来源；
- 修改菜单会触发角色权限重建；
- 权限树和菜单树绑定；
- 资源权限无法独立演进；
- 新增接口权限必须挂到某个菜单下。

### 1.2 请求期仍有 IO

当前 `RbacGuard` 每次请求：

```text
getRoles(uid)        -> 数据库
getPermissions(uid)  -> Redis
permissions.includes -> 判断
```

权限缓存没有可靠失效机制，角色变更后可能继续使用旧缓存。

### 1.3 缺少的能力

- 角色继承；
- 行级数据权限；
- 策略版本与多实例热更新；
- 可审计的策略快照。

## 2. 目标模型

### 2.1 表结构

```text
sys_user
sys_role
  id
  code
  name
  parent_id          # 角色继承
  status

sys_user_roles
  user_id
  role_id

iam_permission
  id
  resource           # system:user
  action             # list
  code               # system:user:list
  name
  group_name
  audience           # admin / client
  source             # system / extension
  status

iam_role_permission
  role_id
  permission_id

iam_role_data_rule
  role_id
  resource
  action
  scope              # all / dept / dept_subtree / self / custom
  cond               # 可选，后续接入白名单 DSL

sys_menu
  id
  parent_id
  path
  component
  icon
  order_no
  # 不再有 permission 字段

sys_role_menu
  role_id
  menu_id
  # 仅用于导航可见性，不产生权限
```

### 2.2 关系

:::mermaid
erDiagram
  SYS_USER ||--o{ SYS_USER_ROLES : assigned
  SYS_ROLE ||--o{ SYS_USER_ROLES : has
  SYS_ROLE ||--o{ IAM_ROLE_PERMISSION : grants
  IAM_PERMISSION ||--o{ IAM_ROLE_PERMISSION : granted
  SYS_ROLE ||--o{ IAM_ROLE_DATA_RULE : owns
  SYS_ROLE ||--o| SYS_ROLE : inherits
  SYS_ROLE ||--o{ SYS_ROLE_MENU : navigates
  SYS_MENU ||--o{ SYS_ROLE_MENU : visible
:::

核心原则：

```text
iam_permission + iam_role_permission = 授权事实
sys_menu + sys_role_menu = 导航事实
两者不互相推导
```

## 3. Casbin 模型

### 3.1 功能权限

```ini
[request_definition]
r = sub, dom, obj, act

[policy_definition]
p = sub, dom, obj, act

[role_definition]
g = _, _

[policy_effect]
e = some(where (p.eft == allow))

[matchers]
m = r.dom == p.dom && r.obj == p.obj && r.act == p.act && g(r.sub, p.sub)
```

- `dom`：`admin` / `client`，或未来租户；
- `sub`：`user:<id>` / `role:<code>`；
- `obj`：资源，例如 `system:user`；
- `act`：动作，例如 `list`；
- `g`：用户→角色、角色→父角色。

### 3.2 数据权限

数据权限单独一个 enforcer：

```ini
[request_definition]
r = sub, obj, act

[policy_definition]
p = role, obj, act, scope, cond

[matchers]
m = r.obj.type == p.obj
    && r.act == p.act
    && hasRole(r.sub, p.role)
    && scopeAllows(p.scope, p.role, r.sub, r.obj)
    && eval(p.cond)
```

`hasRole` 与 `scopeAllows` 只读 `Principal`，不查数据库。

第一版建议：

- `scope` 只支持枚举：`all`、`dept`、`dept_subtree`、`self`、`custom`；
- `cond` 先限制为白名单字段/操作符，不开放任意 `eval`；
- 列表查询与单行校验共用同一套谓词。

### 3.3 只读派生适配器

Casbin 不直接写数据库：

```text
MySQL 关系表
  -> AuthzSnapshot
  -> DerivedAdapter
  -> Casbin Enforcer
```

写入统一走：

```text
RoleService / PermissionService
  -> 更新关系表
  -> 递增 iam_policy_version
  -> 发布版本变更
```

禁止 Casbin `autoSave`，避免绕过审计和版本控制。

## 4. 运行时

### 4.1 请求链路

:::mermaid
sequenceDiagram
  participant C as Client
  participant JWT as JwtAuthGuard
  participant AZ as AuthzGuard
  participant E as AuthzEngine
  participant DB as MySQL

  C->>JWT: Bearer token
  JWT->>JWT: 校验签名 / audience / 黑名单
  JWT->>AZ: userId
  AZ->>E: can(userId, resource, action)
  E-->>AZ: allow / deny
  AZ->>DB: 业务查询（仅业务需要时）
  DB-->>C: 数据
:::

授权判定不查 Redis、不查角色表。

### 4.2 Guard 职责

```text
JwtAuthGuard
  - token 有效性
  - audience
  - 黑名单 / 密码版本 / 单端登录

AuthzGuard
  - @Public / @AllowAnon
  - @RequirePermission
  - superadmin bypass
  - AuthzEngine.can(uid, resource, action)
```

不再从 `request.user.roles` 做最终判断。  
JWT 中的 roles 只用于前端/边缘粗判。

### 4.3 权限查询

`GET /api/account/permissions` 直接从快照读取：

```ts
engine.getPermCodes(userId)
```

删除：

```text
auth:permission:*
MenuService.refreshPerms
MenuService.refreshOnlineUserPerms
```

认证相关的 Redis 仍然保留：

```text
token 黑名单
密码版本
在线 token
```

## 5. 策略快照

### 5.1 快照内容

```ts
interface AuthzSnapshot {
  version: number
  assignments: Array<{ userId: number; role: string }>
  inheritances: Array<{ child: string; parent: string }>
  grants: Array<{ role: string; resource: string; action: string; audience: string }>
  dataRules: Array<{
    role: string
    resource: string
    action: string
    scope: DataScope
    cond: string
  }>
  roleDepts: Array<{ role: string; deptId: number }>
}
```

### 5.2 加载与重载

:::mermaid
flowchart LR
  DB["MySQL 关系表"] --> Load["PolicySource.load()"]
  Load --> Build["构建新 Enforcer"]
  Build --> Swap["原子替换 runtime"]
  Swap --> Serve["请求期内存判定"]
  Write["角色/权限变更"] --> Version["iam_policy_version + 1"]
  Version --> Notify["Redis Pub/Sub + 轮询"]
  Notify --> Load
:::

规则：

- 启动时加载全量快照；
- 变更事务内递增版本；
- 先构建新 enforcer，成功后再替换；
- 加载失败保留旧策略；
- Redis 广播 + 30 秒轮询兜底；
- 权限撤销最终一致，不是强一致。

## 6. API 变更

### 6.1 角色权限

```http
GET /api/rbac/roles/:id/permissions
PUT /api/rbac/roles/:id/permissions

{
  "codes": [
    "system:user:list",
    "system:user:create",
    "system:role:list"
  ]
}
```

不再接收：

```text
menuIds
extraPermissionIds
```

### 6.2 数据规则

```http
GET /api/rbac/roles/:id/data-rules
PUT /api/rbac/roles/:id/data-rules

{
  "rules": [
    {
      "resource": "order",
      "action": "read",
      "scope": "dept_subtree",
      "cond": ""
    }
  ]
}
```

### 6.3 菜单

```http
POST /api/rbac/menus
PUT /api/rbac/menus/:id
```

移除 `permission` 字段。  
菜单只保存路径、组件、图标、排序、显隐。

### 6.4 权限目录

```http
GET /api/rbac/permissions?audience=admin
```

返回按 `group_name/resource` 分组的资源权限树，前端角色表单直接使用。

## 7. 前端调整

### 7.1 角色授权

从菜单树改为资源权限树：

```text
system
├── user
│   ├── list
│   ├── create
│   ├── update
│   └── delete
├── role
│   ├── list
│   └── ...
└── menu
```

提交 `codes`，不再提交 `menuIds`。

### 7.2 菜单管理

删除：

```text
权限标识
```

菜单只管理导航。

### 7.3 路由与按钮

- 路由 meta 中声明所需权限码；
- 前端根据 `/api/account/permissions` 返回的 codes 控制显示；
- 后端仍然做最终校验；
- 前端隐藏不等于安全。

## 8. ESA KV 设计

### 8.1 定位

ESA KV 不保存授权事实，只保存：

```text
全局、低频写、可版本化的只读投影
```

适合：

- 权限目录；
- 角色-权限矩阵；
- 路由 manifest；
- 前端菜单元数据。

不适合：

- 用户级实时权限；
- 权限撤销状态；
- 行级数据权限；
- 需要强一致的授权判断。

### 8.2 版本化键

```text
authz:admin:current
  -> { "version": 42, "manifest": "authz:admin:v42" }

authz:admin:v42:catalog
authz:admin:v42:role-permissions
authz:admin:v42:routes
```

写入顺序：

```text
1. 写完整 v43 快照
2. 写成功后更新 current
3. 旧版本延迟清理
```

读取顺序：

```text
1. 读 current
2. 读对应版本快照
3. 按版本缓存
```

### 8.3 大对象放 CDN

如果快照较大：

```text
ESA KV: current -> { version, url }
CDN/OSS: /authz/v42.json
```

缓存头：

```http
# 版本化快照
Cache-Control: public, max-age=31536000, immutable

# current manifest
Cache-Control: public, max-age=30
```

### 8.4 边缘不做最终授权

ESA 边缘函数可以：

- 校验 JWT 签名；
- 校验 audience；
- 读取全局权限目录；
- 做粗粒度路由判断。

但必须由后端再次执行：

```text
AuthzEngine.can(userId, resource, action)
```

边缘缓存可能是旧版本，不能作为最终安全边界。

## 9. 迁移步骤

### P0：契约与模型

- 新增 `iam_role_data_rule`；
- 新增 `iam_policy_version`；
- `sys_role` 增加 `parent_id`；
- `iam_permission` 增加 `status`、`source`；
- 确认 `audience` 进入 Casbin domain。

### P1：权限数据解耦

- 角色权限继续保留在 `iam_role_permission`；
- 一次性把现有 `menuIds` 对应权限回填到角色权限；
- 把 `extraPermissionIds` 合并进角色权限；
- 停止 `syncMenuDefinitions` / `syncAllRoleMenuPermissions`；
- 删除 `RBAC_MENU_PORT`；
- 删除 `sys_menu.permission`。

### P2：角色授权 API

- `PUT /roles/:id/permissions` 接收 `codes`；
- 删除 `menuIds`、`extraPermissionIds`；
- 菜单管理移除权限字段；
- 前端角色表单切换为资源权限树。

### P3：Casbin 功能权限

- 实现 `PolicySource`、`DerivedAdapter`、`AuthzRuntime`；
- 加载 assignments / inheritances / grants；
- 实现 `can`、`getPermCodes`、`getImplicitRoles`；
- `AuthzGuard` 改为 `engine.can`；
- 删除请求期角色查询和 Redis 权限读取。

### P4：数据权限

- 增加 `scope` 枚举与 `Principal`；
- 实现 `rulePredicate`；
- 列表查询 SQL 下推；
- 单行详情/修改前复核；
- `cond` 先做白名单，不开放任意表达式。

### P5：ESA KV 投影

- 发布版本化快照；
- KV 只存 manifest/全局目录；
- 大对象放 CDN/OSS；
- 边缘只做粗判，后端最终授权。

### P6：清理

删除：

```text
system/src/modules/.../menu 权限同步逻辑
RBAC_MENU_PORT
auth:permission:* 缓存
role.menuIds 授权字段
role.extraPermissionIds
sys_menu.permission
```

保留：

```text
sys_menu
sys_role_menu
```

仅用于导航。

## 10. 兼容与回滚

- `/api/system/*` 旧路由保留一个版本；
- 角色接口先双读 `codes` / `menuIds`，再切主路径；
- 权限快照加载失败时保留旧 runtime；
- 可回退到旧 RBAC Guard 的环境变量开关；
- 数据迁移只做增量回填，不物理删除旧列，确认后再清理。

## 11. 风险

| 风险 | 处理 |
| --- | --- |
| Casbin 模型复杂度 | 功能/数据两个 enforcer，分别测试 |
| `eval(cond)` 注入 | 白名单字段/操作符，或预编译 AST |
| MySQL SQL 方言 | `?` / `IN (?)`，不要照搬 PostgreSQL `$1` |
| 快照内存 | 按租户/应用分片，监控大小 |
| 角色继承成环 | 写入检测 + 深度限制 |
| 撤销非实时 | Redis 广播 + 短轮询；高风险操作回源 |
| audience 丢失 | Casbin 增加 domain |
| 边缘缓存旧策略 | 边缘只做粗判，后端最终校验 |
| 菜单解耦后导航 | `sys_role_menu` 仅导航，或前端按路由权限过滤 |

## 12. 验收标准

- [ ] `sys_menu` 不再有 `permission`；
- [ ] 角色授权只提交 `codes`；
- [ ] `iam_role_permission` 是唯一授权事实源；
- [ ] `AuthzGuard` 不查 Redis、不查角色表；
- [ ] 角色继承可用，且有防环校验；
- [ ] 数据权限列表与单行校验语义一致；
- [ ] `GET /api/account/permissions` 从快照读取；
- [ ] 多实例策略版本可重载；
- [ ] ESA KV 只存全局只读投影；
- [ ] 边缘不能替代后端最终授权；
- [ ] 旧 `/api/system/*` 路径有兼容方案；
- [ ] 权限变更后无需用户重新登录即可生效。
