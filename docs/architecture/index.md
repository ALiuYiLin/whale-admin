<script>
import { Mermaid } from '../.vitepress-react/components/Mermaid.tsx'
</script>

# 总体架构

Whale Admin 采用**模块化单体**：每个模块都是一个垂直应用切片，自己拥有可请求 API、应用服务、权限声明和必要的数据访问。

模块之间是**同级关系**，可以按业务需要相互组合、相互依赖。`main.ts` / `createWhaleApp` 只是组合根，不是模块之上的“应用层”。

## 1. 模块即应用切片

:::mermaid
flowchart TB
  subgraph Runtime["组合根（不是架构层）"]
    Bootstrap["main.ts<br/>选择并组装模块"]
  end

  subgraph Modules["同级应用模块"]
    Auth["auth<br/>/api/auth/*<br/>登录 + JWT + 权限守卫"]
    Rbac["rbac<br/>/api/rbac/*<br/>用户 / 角色 / 部门 / 角色权限"]
    Dict["dict<br/>/api/dict/*<br/>字典类型 / 字典项"]
    Log["log<br/>/api/log/*<br/>登录日志 / 验证码日志"]
    Todo["todo<br/>/api/todo/*<br/>list / create / update / delete"]
    Blog["blog ...<br/>其他业务模块"]
  end

  subgraph Shared["共享库（不是应用模块）"]
    Contracts["contracts<br/>权限元数据 / Principal / 扩展协议"]
    Core["core<br/>启动器 / 日志 / 异常"]
    DB["db-*<br/>连接 / 仓储基类"]
  end

  Bootstrap --> Auth
  Bootstrap --> Rbac
  Bootstrap --> Dict
  Bootstrap --> Log
  Bootstrap --> Todo
  Bootstrap --> Blog

  Auth --> Rbac
  Rbac --> Auth
  Todo --> Auth
  Dict --> Shared
  Log --> Shared

  Auth --> Shared
  Rbac --> Shared
  Todo --> Shared
:::

关键点：

- `auth`、`rbac`、`todo` 是同一层级的应用模块；
- 它们各自拥有自己的 API；
- `auth ↔ rbac` 可以相互依赖，因为它们共同构成“认证 + 授权”能力；
- `todo` 只依赖 `auth` 提供的守卫/权限声明，不关心 admin 还是 client；
- `contracts`、`core`、`db-*` 是共享库，不是模块的上层。

## 2. API 归属

每个可请求 API 必须属于一个模块：

| 模块 | API 示例 | 职责 |
| --- | --- | --- |
| `auth` | `/api/auth/login`、`/api/auth/logout`、`/api/auth/captcha` | 登录、Token、认证 Guard、`@RequirePermission` 执行 |
| `rbac` | `/api/rbac/users`、`/api/rbac/roles`、`/api/rbac/depts`、`/api/rbac/permissions` | 用户、角色、部门、角色权限管理 |
| `dict` | `/api/dict/types`、`/api/dict/items` | 字典类型、字典项管理 |
| `log` | `/api/log/login/list`、`/api/log/captcha/list` | 登录日志、验证码日志查询 |
| `todo` | `/api/todo`、`/api/todo/:id` | Todo 业务 API 与权限声明 |
| `blog` | `/api/blog/posts` | 博客业务 API 与权限声明 |

路由前缀可以按实际部署调整，但 Controller 必须归属某个模块，不能出现“应用层 Controller”。

例如 RBAC 可以继续使用：

```text
/api/system/users
/api/system/roles
/api/system/depts
```

只要这些 Controller 在 `rbac` 模块内，而不是放在一个独立的“应用层”。

## 3. auth 与 rbac 的关系

这两个模块是**同级、相互依赖**的：

:::mermaid
flowchart LR
  Auth["auth 模块"]
  Rbac["rbac 模块"]

  Auth -- "登录 / 当前用户 / Guard" --> Rbac
  Rbac -- "用户、角色、部门、权限查询" --> Auth
:::

### auth 负责

- `login` / `logout` / `refresh`
- JWT 签发与校验
- `JwtAuthGuard`
- `@RequirePermission` / `@Public` / `@AllowAnon`
- audience 校验
- 将权限判断委托给 RBAC

### rbac 负责

- 用户管理
- 角色管理
- 部门管理
- 权限定义与角色权限关系
- 为 auth 的权限守卫提供权限判断能力

### 为什么可以互相依赖

因为它们不是上下层，而是同一个认证授权域的两个模块：

```text
auth 需要 rbac 回答“这个用户有没有权限”
rbac 需要 auth 回答“当前请求是谁”
```

在 Nest 运行时可以通过显式模块导入或 `forwardRef` 处理。

在物理包层面，如果两个包互相 import 会形成包循环，可以：

1. 把共享的权限元数据/Principal 接口放进 `contracts`；
2. 由运行时组合根把两个模块接起来；
3. 或者把 auth/rbac 放在同一个应用包内，只做模块级拆分。

不要为了“避免一切循环依赖”强行再造一层应用层。

## 4. todo 模块的定位

`todo` 不区分 admin 还是 client：

- 同一个 `GET /api/todo` 可以同时服务后台和客户端；
- 是否允许访问由权限决定，而不是由模块决定；
- 权限字段由模块声明。

```ts
export const TODO_PERMISSIONS = {
  LIST: 'todo:list',
  CREATE: 'todo:create',
  UPDATE: 'todo:update',
  DELETE: 'todo:delete',
} as const
```

Controller：

```ts
@Get()
@RequirePermission(TODO_PERMISSIONS.LIST)
list() {
  return this.service.list()
}
```

权限元数据：

```ts
{
  code: 'todo:list',
  name: 'Todo 列表',
  group: 'todo',
  audience: 'admin',
}
```

如果客户端也需要 Todo：

```ts
{
  code: 'todo:list',
  name: 'Todo 列表',
  group: 'todo',
  audience: 'client',
}
```

同一个 Todo 模块，通过 `audience` 和权限分配适配不同应用，而不是复制一份 Todo 逻辑。

## 5. 启动器不是应用层

`main.ts` 只做三件事：

1. 选择运行哪些模块；
2. 提供端口/配置/基础设施；
3. 创建 Nest 应用。

```ts
const whale = createWhaleApp({
  baseModule: AppModule,
  adapter: fastifyApp,
})

whale.use(createRbacExtension())
whale.use(createLogExtension())
whale.use(createDictExtension())
whale.use(createAuthExtension())
whale.use(TodoExtension)

const app = await whale.create()
```

它不是业务层，也不包含业务 Controller。

## 6. 请求链路

:::mermaid
sequenceDiagram
  participant Client as 客户端
  participant Auth as auth Guard
  participant Rbac as rbac 权限判断
  participant Todo as todo Controller
  participant DB as todo Repository

  Client->>Auth: GET /api/todo
  Auth->>Auth: 解析 token / 当前用户 / audience
  Auth->>Rbac: 是否有 todo:list 权限
  Rbac-->>Auth: allow / deny
  Auth->>Todo: allow
  Todo->>DB: 查询数据
  DB-->>Todo: todo list
  Todo-->>Client: 200
:::

## 7. 共享库

```text
contracts   扩展协议、权限元数据、Principal 接口
core        启动器、日志、异常、基础设施组装
db-*        连接池、BaseRepository
```

这些是库，不是应用模块。

它们可以被模块依赖，但不应反向依赖某个业务模块。

## 8. 设计原则

1. **模块即应用切片**：每个模块拥有自己的 API、服务和权限声明。
2. **模块同级**：auth、rbac、todo、blog 可以相互组合和依赖。
3. **组合根不是层**：`main.ts` 只负责组装，不承载业务。
4. **权限跟 API 走**：每个模块声明自己的权限字段。
5. **不区分 admin/client 的模块**：Todo/Blog 等业务模块只提供 API，访问差异由权限和 audience 决定。
6. **共享库不反向依赖业务模块**。
