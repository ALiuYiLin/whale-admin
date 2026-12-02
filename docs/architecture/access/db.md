<script>
import { Mermaid } from '../../.vitepress-react/components/Mermaid.tsx'
</script>

# access 数据库设计

`access` 模块使用两类数据：

```text
MySQL：用户、角色、菜单、权限事实
Redis：Principal 缓存、Token 状态
```

Redis 是缓存；MySQL 是持久化事实源。

## 1. ER 图

:::mermaid
erDiagram
  SYS_DEPT ||--o{ SYS_USER : contains
  SYS_USER ||--o{ SYS_USER_ROLES : assigned
  SYS_ROLE ||--o{ SYS_USER_ROLES : has
  SYS_ROLE ||--o| SYS_ROLE : inherits
  SYS_ROLE ||--o{ SYS_ROLE_MENUS : navigates
  SYS_MENU ||--o{ SYS_ROLE_MENUS : visible
  SYS_ROLE ||--o{ IAM_ROLE_PERMISSION : grants
  IAM_PERMISSION ||--o{ IAM_ROLE_PERMISSION : granted
  SYS_ROLE ||--o{ IAM_ROLE_DATA_RULE : owns
  SYS_USER ||--o{ USER_ACCESS_TOKENS : issues
  USER_ACCESS_TOKENS ||--o| USER_REFRESH_TOKENS : refreshes

  SYS_DEPT {
    int id PK
    int parent_id
    varchar name
  }
  SYS_USER {
    int id PK
    varchar username UK
    varchar password
    varchar psalt
    tinyint status
    int dept_id FK
  }
  SYS_ROLE {
    int id PK
    int parent_id
    varchar value UK
    varchar name UK
    tinyint status
  }
  SYS_USER_ROLES {
    int user_id PK,FK
    int role_id PK,FK
  }
  SYS_MENU {
    int id PK
    int parent_id
    varchar path
    varchar name
    tinyint type
    tinyint status
  }
  SYS_ROLE_MENUS {
    int role_id PK,FK
    int menu_id PK,FK
  }
  IAM_PERMISSION {
    int id PK
    varchar code UK
    varchar name
    varchar description
    varchar status
  }
  IAM_ROLE_PERMISSION {
    int role_id PK,FK
    int permission_id PK,FK
  }
  IAM_ROLE_DATA_RULE {
    int id PK
    int role_id FK
    varchar resource
    varchar action
    varchar scope
    varchar cond
  }
  USER_ACCESS_TOKENS {
    varchar id PK
    varchar value
    datetime expired_at
    int user_id FK
  }
  USER_REFRESH_TOKENS {
    varchar id PK
    varchar value
    datetime expired_at
    varchar accessTokenId FK
  }
:::

## 2. 用户与部门

### sys_user

| 字段 | 说明 |
| --- | --- |
| `id` | 主键 |
| `username` | 登录名，唯一 |
| `password` / `psalt` | 密码哈希与盐 |
| `nickname` / `avatar` / `email` / `phone` / `qq` | 资料 |
| `status` | `1` 启用，`0` 禁用/冻结 |
| `dept_id` | 所属部门 |
| `created_at` / `updated_at` | 时间 |

### sys_dept

部门树：

```text
id, parent_id, name, ...
```

`sys_user.dept_id` 外键指向 `sys_dept.id`。

## 3. 角色与角色继承

### sys_role

| 字段 | 说明 |
| --- | --- |
| `id` | 主键 |
| `parent_id` | 父角色，用于继承 |
| `value` | 角色标识，如 `admin` |
| `name` | 角色名称 |
| `status` | `1` 启用，`0` 禁用 |

`parent_id` 目前是逻辑关系，没有数据库级自引用外键；快照加载时构建角色继承图，并用 visited 防环。

### sys_user_roles

```text
user_id + role_id 联合主键
```

用户和角色的多对多关系。

## 4. 菜单

### sys_menu

```text
id
parent_id
path
name
type       # 0 目录，1 菜单
icon
order_no
component
keep_alive
show
status
is_ext
ext_open_mode
active_menu
```

菜单只负责导航。

**没有 `permission` 字段。**

### sys_role_menus

```text
role_id + menu_id 联合主键
```

只控制导航可见性，不产生接口权限。

## 5. 权限

### iam_permission

| 字段 | 说明 |
| --- | --- |
| `id` | 主键 |
| `code` | 权限码，唯一，如 `system:user:list`；支持任意层级 |
| `name` | 中文权限名称 |
| `description` | 权限说明 |
| `status` | `active` / `inactive` |

`code` 是唯一授权标识，不再拆 `resource` / `action`，也不保存 `group_name`、`audience`、`source`。

权限分组直接取 `code` 的段前缀：

```text
system:user:list        -> system
extension:todo:list     -> extension
app:health:network      -> app
```

通配符：

```text
*   匹配一个 segment
**  只允许出现在末尾，匹配剩余 segment
```

角色可以授予通配权限，接口始终要求具体权限。前端 `$auth` 仍使用展开后的具体权限码。

`code` 是接口判断使用的最终权限码。

### iam_role_permission

```text
role_id + permission_id 联合主键
```

角色直接绑定资源权限。  
不再通过 `sys_role_menus` 或 `sys_menu.permission` 推导权限。

### iam_role_data_rule

| 字段 | 说明 |
| --- | --- |
| `role_id` | 角色 |
| `resource` | 资源 |
| `action` | 动作 |
| `scope` | `all` / `dept` / `dept_subtree` / `self` / `custom` |
| `cond` | 可选条件 |

当前用于管理配置；业务列表的行级 SQL 过滤尚未接入。

### iam_policy_version

单行版本表：

```text
id = 1
version
```

用于后续策略版本化与边缘/多实例刷新；当前快照变更后直接 reload。

## 6. Token 表

### user_access_tokens

| 字段 | 说明 |
| --- | --- |
| `id` | UUID |
| `value` | JWT 原文 |
| `expired_at` | 过期时间 |
| `user_id` | 所属用户 |
| `created_at` | 创建时间 |

### user_refresh_tokens

| 字段 | 说明 |
| --- | --- |
| `id` | UUID |
| `value` | refresh token |
| `expired_at` | 过期时间 |
| `accessTokenId` | 关联 access token |

认证请求期不再查询这两张表；它们用于登录、刷新、登出和审计。

## 7. Redis 数据

| Key | 用途 |
| --- | --- |
| `auth:principal:{uid}` | 用户 Principal 缓存 |
| `auth:token:{uid}` | 当前 access token（单端登录） |
| `token:blacklist:{token}` | Token 黑名单 |
| `auth:passwordVersion:{uid}` | 密码版本 |

Principal 缓存 TTL 建议 60–300 秒；用户、角色、冻结状态变化时主动删除。

## 8. 数据不变量

- `iam_role_permission` 是唯一角色授权事实；
- `sys_menu` 不参与权限推导；
- `sys_role_menus` 只影响导航；
- `sys_user.status = 0` 必须阻止新的认证请求；
- `iam_permission.code` 必须唯一；
- 角色继承不能成环；
- 删除角色前必须确认没有关联用户；
- 删除权限定义前必须确认没有角色授权引用。
