<script>
import { Mermaid } from '../.vitepress-react/components/Mermaid.tsx'
</script>

# RBAC 重构方案

> 状态：核心方案已实施（2026-12-02）。
>
> 已完成：菜单权限解耦、角色资源权限、Redis Principal、内存角色权限快照、角色继承、数据规则表/API。
> 未引入 Casbin：初步基准显示扁平权限判断用编译快照更快；保留 `AuthzRuntime` 位置，后续按真实场景评估。
> 数据规则已支持管理，但尚未接入各业务列表查询。
>
> 目标：菜单只负责导航，角色直接绑定资源权限；用户角色/状态放 Redis Principal，角色权限放内存快照；权限判断不查数据库；Casbin 是否引入由基准测试决定。

## 1. 决策摘要

```text
菜单不再产生权限
角色直接绑定资源权限
Redis 缓存 Principal（角色、状态、版本）
内存快照保存角色继承 + 角色权限
请求期 1 次 Redis + 1 次业务 DB
Casbin 先做基准测试，不默认引入
```

最终请求链路：

```text
Client
  -> Backend
  -> JWT 验签
  -> Redis MGET Principal + token 状态
  -> 内存快照计算权限
  -> DB 查询业务数据
  -> 返回
```

稳态：

```text
Redis：1 次
DB：1 次业务查询
```

## 2. 当前问题

### 2.1 菜单与权限耦合

```text
sys_menu.permission
  -> iam_permission(source=menu)
  -> sys_role_menus
  -> iam_role_permission
```

角色授权：

```text
menuIds + extraPermissionIds
  -> syncRolePermissions
  -> iam_role_permission
```

问题：

- 菜单既是导航，又是权限来源；
- 修改菜单会重建角色权限；
- 权限树与菜单树绑定；
- 资源权限无法独立演进。

### 2.2 请求期 IO 过多

普通用户、权限缓存命中、`MULTI_DEVICE_LOGIN=true` 时，当前大致是：

```text
Redis 3 次
DB 6 次
业务 N 次
```

Redis：

- token 黑名单；
- 密码版本；
- 用户权限缓存。

DB：

- 用户是否有效；
- JWT 角色 ID；
- JWT 角色值；
- RbacGuard 角色 ID；
- RbacGuard 角色值；
- access token 是否存在。

角色被查询了两遍，`RbacGuard` 没有复用 `JwtStrategy` 已加载的角色。

### 2.3 缺少的能力

- 角色继承；
- 行级数据权限；
- 策略版本与热重载；
- 明确的 Principal 缓存。

## 3. 目标数据模型

```text
sys_user
sys_role
  id
  code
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
  cond

iam_policy_version
  id = 1
  version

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
  # 仅用于导航可见性
```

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

原则：

```text
iam_permission + iam_role_permission = 授权事实
sys_menu + sys_role_menu = 导航事实
两者不互相推导
```

## 4. 三层职责

:::mermaid
flowchart LR
  JWT["JWT<br/>uid / aud / pv / tv"] --> Guard["JwtAuthGuard"]
  Guard --> Redis["Redis Principal<br/>roles / status / versions"]
  Redis --> Authz["AuthzGuard"]
  Authz --> Snapshot["内存角色权限快照"]
  Authz --> DB["业务 DB 查询"]
:::

### Redis：用户 Principal

```text
auth:principal:{uid}
```

```json
{
  "uid": 1001,
  "roles": ["role:manager", "role:auditor"],
  "status": "active",
  "passwordVersion": 3,
  "tokenVersion": 5,
  "policyVersion": 42
}
```

字段：

| 字段 | 用途 |
| --- | --- |
| `roles` | 直接角色，不含继承展开 |
| `status` | `active` / `frozen` / `disabled` |
| `passwordVersion` | 改密后强制旧 token 失效 |
| `tokenVersion` | 强制下线/全端撤销 |
| `policyVersion` | 权限版本，便于前端/调试 |

### 内存：角色权限快照

```ts
interface AuthzSnapshot {
  version: number
  inheritances: Array<{ child: string; parent: string }>
  grants: Array<{
    role: string
    resource: string
    action: string
    audience: string
  }>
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

不再把全量 `userId -> roles` 放进快照，避免用户量大时内存膨胀。

### DB：业务数据

只查询接口真正需要的数据，不参与授权判断。

## 5. 为什么不使用 `frozen_role`

不建议：

```json
{
  "roles": ["role:manager", "frozen_role"]
}
```

原因：

- 角色属于授权域，冻结属于账户状态；
- `frozen_role` 可能被角色继承、权限树、审计误处理；
- admin 用户同时有 `admin` 和 `frozen_role` 时，必须保证冻结检查在 admin bypass 之前；
- 状态塞进角色后，语义不清晰。

使用：

```json
{
  "status": "frozen",
  "frozenUntil": 1700000000
}
```

规则：

- `status` 持久化在 DB；
- Redis 只是缓存；
- 缓存 TTL 控制缓存生命周期；
- 临时冻结用 `frozenUntil`；
- 永久冻结不设状态 TTL；
- 冻结检查必须在 admin bypass 之前。

## 6. 请求期 IO

### 6.1 当前

```text
Redis 3 + DB 6 + 业务 N
```

### 6.2 目标

```text
Redis 1（MGET principal + token 状态）
DB 1（业务查询）
```

`MGET`：

```text
auth:principal:{uid}
auth:token:{jti}:revoked
```

一次 RTT 取两个 key。

:::mermaid
sequenceDiagram
  participant C as Client
  participant JWT as JwtAuthGuard
  participant R as Redis
  participant AZ as AuthzGuard
  participant E as Memory Snapshot
  participant DB as MySQL

  C->>JWT: Bearer token
  JWT->>JWT: 验签 / aud
  JWT->>R: MGET principal + token revoked
  R-->>JWT: principal / revoked
  JWT->>JWT: status / pv / tv
  JWT->>AZ: uid + roles
  AZ->>E: can(roles, resource, action)
  E-->>AZ: allow / deny
  AZ->>DB: 业务查询
  DB-->>C: data
:::

### 6.3 缓存未命中

```text
Redis miss
  -> DB 加载用户/角色/状态
  -> 回填 principal
  -> 继续
```

此时会多一次 DB。  
稳态是 2 次 IO，不能保证所有请求都是 2 次。

### 6.4 Redis 不可用

推荐 fail-closed：

```text
Redis 不可用
  -> 503 / 拒绝
```

不要为了可用性直接放行。

## 7. 角色与权限更新

### 7.1 用户角色变化

```text
更新 sys_user_roles
  -> 删除/更新 auth:principal:{uid}
  -> 可选 tokenVersion + 1
```

### 7.2 账户冻结/解冻

```text
更新 sys_user.status
  -> 更新 auth:principal:{uid}.status
  -> 可选 tokenVersion + 1
```

冻结立即生效，不依赖用户重新登录。

### 7.3 角色权限变化

```text
更新 iam_role_permission
  -> iam_policy_version + 1
  -> 重载内存快照
```

不需要逐个更新用户的 principal。

### 7.4 角色继承变化

```text
更新 sys_role.parent_id
  -> 校验无环/深度
  -> iam_policy_version + 1
  -> 重载快照
```

## 8. Casbin 是否必要

### 8.1 结论

**先不默认引入 Casbin。**

先实现一个统一的运行时接口：

```ts
interface AuthzRuntime {
  can(roles: string[], resource: string, action: string): boolean
  getPermCodes(roles: string[]): string[]
}
```

内部可以先使用编译后的 Map/Set：

```ts
Map<role, Set<resource:action>>
```

如果基准测试证明 Casbin 足够快，再替换实现，不影响 Guard 和业务代码。

### 8.2 何时值得用 Casbin

适合：

- 角色继承层级复杂；
- 需要策略化配置；
- 需要统一的功能权限 + 数据权限模型；
- 需要策略热更新；
- 需要表达式能力。

不适合：

- 只有扁平角色；
- 只有 `resource:action` 判断；
- 追求最小依赖和最低延迟。

### 8.3 基准测试设计

在独立的 `bench/authorization` 或 `tools/benchmark` 中进行，不进入生产依赖。

对比：

```text
A. 编译快照：Map<role, Set<code>> + Set.has
B. Casbin：enforceSync
```

数据规模：

```text
用户：1k / 10k
角色：100 / 1k
权限：1k / 10k
角色继承深度：0 / 1 / 3 / 5
```

场景：

- 单角色；
- 多角色；
- 有继承；
- 无继承；
- 冷启动加载；
- 热重载；
- 缓存未命中。

指标：

```text
ops/sec
p50 / p95 / p99
启动加载耗时
重载耗时
内存占用
```

要求：

- 相同 Node 版本、相同机器；
- 预热后测量；
- 不包含 Redis/DB；
- 使用真实比例的角色/权限数据；
- 保留基准脚本和结果。

### 8.4 初步基准

在独立脚本中做了一次合成基准，仅用于判断方向，不代表生产数据：

```text
用户：5,000
角色：200
资源：200
动作：4
角色权限：2,000
检查次数：20,000
```

结果：

| 实现 | 耗时 | 吞吐 |
| --- | --- | --- |
| `Map<role, Set<code>> + Set.has` | 约 7 ms | 约 2.7M ops/s |
| Casbin `enforceSync` | 约 12.7 s | 约 1.6k ops/s |

Casbin 版本已经执行 `buildRoleLinks()`，数据相同、命中数相同。

这组数据说明：

- 对**扁平角色 + 权限码判断**，编译快照明显更快；
- Casbin 的 `enforceSync` 在策略数量较大时会做大量角色/策略匹配；
- Casbin 的价值是模型能力，不是简单权限判断的吞吐。

这不是生产结论。真实系统需要用自己的角色层级、策略数量、命中率复测。

### 8.5 决策标准

| 结果 | 选择 |
| --- | --- |
| 编译快照 p99 明显更低 | 不上 Casbin |
| Casbin 延迟可接受，且需要继承/策略 | 用 Casbin |
| Casbin 只在复杂继承时变慢 | 按角色层级选择实现 |
| 两者差异小于业务 DB 耗时 | 优先简单实现 |

不要为了“Casbin 更快”而引入 Casbin。  
如果基准测试显示 `Set.has` 更快，Casbin 的价值只在于模型能力，而不是性能。

## 9. 如果使用 Casbin

### 9.1 功能权限

```ini
[request_definition]
r = sub, dom, obj, act

[policy_definition]
p = sub, dom, obj, act

[role_definition]
g = _, _

[matchers]
m = r.dom == p.dom
    && r.obj == p.obj
    && r.act == p.act
    && g(r.sub, p.sub)
```

### 9.2 数据权限

```ini
p = role, obj, act, scope, cond

m = r.obj.type == p.obj
    && r.act == p.act
    && hasRole(r.sub, p.role)
    && scopeAllows(p.scope, p.role, r.sub, r.obj)
    && eval(p.cond)
```

### 9.3 只读适配器

```text
MySQL 关系表
  -> AuthzSnapshot
  -> DerivedAdapter
  -> Casbin Enforcer
```

禁止 Casbin `autoSave`，所有写入走 RoleService / PermissionService。

### 9.4 注意事项

- 功能/数据两个 enforcer，避免 Casbin effect 解析限制；
- `eval(cond)` 必须白名单或预编译；
- MySQL SQL 使用 `?` / `IN (?)`，不要照搬 PostgreSQL `$1`；
- 列表查询与单行校验共用同一套谓词；
- 角色继承防环、限制深度；
- audience 必须进入 domain。

## 10. API 与菜单

### 10.1 角色权限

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

### 10.2 数据规则

```http
GET /api/rbac/roles/:id/data-rules
PUT /api/rbac/roles/:id/data-rules
```

### 10.3 菜单

```http
POST /api/rbac/menus
PUT /api/rbac/menus/:id
```

移除 `permission` 字段。  
`sys_role_menu` 只控制导航可见性。

### 10.4 前端

- 角色表单使用资源权限树；
- 菜单表单不再有权限标识；
- 路由 meta 声明权限码；
- 前端根据 `/api/account/permissions` 控制显示；
- 后端仍然做最终校验。

## 11. 迁移步骤

### P0：契约和数据模型

- 新增 `iam_role_data_rule`；
- 新增 `iam_policy_version`；
- `sys_role` 增加 `parent_id`；
- `iam_permission` 增加 `status` / `source`；
- 确认 audience 进入 domain。

### P1：菜单解耦

- 一次性把现有 `menuIds` 对应权限回填到角色权限；
- 把 `extraPermissionIds` 合并进角色权限；
- 停止 `syncMenuDefinitions` / `syncAllRoleMenuPermissions`；
- 删除 `RBAC_MENU_PORT`；
- 删除 `sys_menu.permission`。

### P2：Redis Principal

- 实现 `auth:principal:{uid}`；
- JwtAuthGuard 使用 MGET 读取 principal + token 状态；
- 删除每请求用户状态、角色、token 存在性 DB 查询；
- 冻结/解冻、角色变更时更新 principal；
- 缓存 miss 回源 DB；
- Redis 故障 fail-closed。

### P3：内存角色快照

- 实现 `AuthzRuntime`；
- 加载角色继承、角色权限、数据规则；
- `AuthzGuard` 使用 principal.roles + snapshot；
- 删除请求期权限 Redis；
- 删除重复角色查询。

### P4：Casbin 基准测试与选型

- 实现 `bench/authorization`；
- 对比 Set 与 Casbin；
- 根据 p99、内存、加载时间决定是否引入；
- 如果引入，替换 `AuthzRuntime` 实现，不改 Guard。

### P5：数据权限

- 增加 scope / cond；
- 列表 SQL 下推；
- 单行复核；
- `cond` 白名单，不开放任意表达式。

### P6：清理

删除：

```text
auth:permission:*
MenuService.refreshPerms
MenuService.refreshOnlineUserPerms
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

## 12. ESA KV 决策

不采用 ESA KV 作为授权链路的一部分。

原因：

- Redis Principal 已经在后端；
- ESA KV 不适合用户级实时状态；
- 边缘缓存会引入权限撤销延迟；
- 后端 2 次 IO 已经达到目标。

ESA KV 可以留给未来：

```text
全局权限目录
路由 manifest
前端静态元数据
```

但不进入授权事实源。

## 13. 风险

| 风险 | 处理 |
| --- | --- |
| Redis principal 丢失 | miss 回源 DB；故障 fail-closed |
| 冻结状态误放行 | status 检查在 admin bypass 之前 |
| TTL 误当状态过期 | TTL 只控制缓存，状态持久化 DB |
| 角色缓存过期 | 短 TTL + 主动失效 |
| 角色继承成环 | 写入检测 + 深度限制 |
| Casbin 性能不如 Set | 基准测试后决定，保留 Runtime 接口 |
| `eval(cond)` 注入 | 白名单/预编译 AST |
| MySQL SQL 方言 | `?` / `IN (?)` |
| 快照内存 | 只存角色矩阵，不存全量用户角色 |
| 撤销非实时 | principal 主动失效 + 短 TTL |

## 14. 验收标准

- [ ] `sys_menu` 不再有 `permission`；
- [ ] 角色授权只提交 `codes`；
- [ ] `sys_user.status` 冻结立即生效；
- [ ] `frozen` 不是普通角色；
- [ ] Redis Principal 包含 roles/status/pv/tv；
- [ ] 请求期认证只做 1 次 Redis MGET；
- [ ] 请求期授权不查 Redis、不查角色表；
- [ ] 业务 DB 查询 1 次为主；
- [ ] 缓存 miss 有回源；
- [ ] Redis 故障 fail-closed；
- [ ] 角色继承防环；
- [ ] Casbin 基准测试完成并有结论；
- [ ] 数据权限列表与单行语义一致；
- [ ] 旧 `/api/system/*` 路径有兼容方案。
