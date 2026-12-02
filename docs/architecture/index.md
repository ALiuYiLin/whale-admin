<script>
import { Mermaid } from '../.vitepress-react/components/Mermaid.tsx'
</script>

# 总体架构

Whale Admin 采用**模块化单体**：每个模块都是一个垂直应用切片，自己拥有可请求 API、应用服务、权限声明和必要的数据访问。

模块之间是**同级关系**，可以按业务需要相互组合、相互依赖。`main.ts` / `createWhaleApp` 只是组合根，不是模块之上的“应用层”。

## 1. 当前模块

:::mermaid
flowchart TB
  subgraph Runtime["组合根（不是架构层）"]
    Bootstrap["main.ts<br/>选择并组装模块"]
  end

  subgraph Modules["同级应用模块"]
    Auth["auth<br/>/api/auth/*<br/>登录 + JWT + 权限守卫"]
    Rbac["rbac<br/>/api/rbac/*<br/>用户 / 角色 / 部门 / 权限"]
    Dict["dict<br/>/api/dict/*<br/>字典类型 / 字典项"]
    Log["log<br/>/api/log/*<br/>登录日志 / 验证码日志"]
    Todo["todo<br/>/api/extensions/todo<br/>业务扩展示例"]
  end

  subgraph Shared["共享库（不是应用模块）"]
    Common["server-common<br/>常量 / DTO / 异常 / 工具 / 分页"]
    Contracts["server-contracts<br/>权限元数据 / Principal / 扩展协议"]
    Core["server-core<br/>WhaleApplication / createWhaleApp"]
    DB["server-db-*<br/>连接 / BaseEntity / BaseRepository"]
  end

  Bootstrap --> Auth
  Bootstrap --> Rbac
  Bootstrap --> Dict
  Bootstrap --> Log
  Bootstrap --> Todo

  Auth --> Rbac
  Auth --> Shared
  Rbac --> Shared
  Dict --> Shared
  Log --> Shared
  Todo --> Shared
:::

关键点：

- `auth`、`rbac`、`dict`、`log`、`todo` 是同一层级的应用模块；
- 它们各自拥有自己的 API；
- `auth` 直接依赖 `rbac` 的用户/角色/菜单能力；
- `rbac` 不反向 import auth 实现，只消费 `contracts` 与 auth 注册的全局 Guard；
- 每个模块都是一个 `Nest Module`，由 `main.ts` 选择是否启用。

## 2. 物理结构

```text
packages/
├── server-common/          # 常量、DTO、异常、工具、分页、env
├── server-contracts/       # 权限元数据、Principal、扩展协议
├── server-core/            # createWhaleApp / WhaleApplication
├── server-user/            # 用户、部门
├── server-rbac/            # 角色、菜单、权限目录、数据规则
├── server-auth/            # 登录、Token、JWT、Guard
├── server-authorization/   # 权限快照、通配匹配
├── server-dict/            # 字典类型、字典项
├── server-log/             # 登录日志、验证码日志
├── server-todo/            # Todo 扩展
└── server-db-*/
```

依赖方向：

```text
server-user -> server-rbac -> server-authorization
server-auth -> server-user / server-rbac / server-authorization
```

`server-auth` 直接 import `UserService`、`RoleService`、`AuthzSnapshotService`，不再经过端口薄壳。

## 3. API 归属

每个可请求 API 必须属于一个模块：

| 模块 | 新路径 | 兼容路径 | 职责 |
| --- | --- | --- | --- |
| `auth` | `/api/auth/*`、`/api/account/*` | 无 | 登录、Token、验证码、JWT 认证 |
| `user` | `/api/rbac/users`、`/depts` | `/api/system/users` 等 | 用户、部门、账户资料 |
| `rbac` | `/api/rbac/roles`、`/menus`、`/permissions` | `/api/system/roles` 等 | 角色、菜单、权限目录、数据规则 |
| `dict` | `/api/dict/types`、`/api/dict/items` | `/api/system/dict-type`、`/api/system/dict-item` | 字典类型、字典项 |
| `log` | `/api/log/login/list`、`/api/log/captcha/list` | `/api/system/log/*` | 登录日志、验证码日志 |
| `todo` | `/api/extensions/todo` | 无 | Todo 扩展 API |

路由前缀可以按部署调整，但 Controller 必须归属某个模块，不能出现“应用层 Controller”。

## 4. auth 与 user / rbac 的关系

:::mermaid
flowchart LR
  subgraph Access["access 领域"]
    Auth["server-auth<br/>登录 / Token / Guard"]
    User["server-user<br/>用户 / 部门"]
    Rbac["server-rbac<br/>角色 / 菜单 / 权限"]
    Authz["server-authorization<br/>权限快照"]
  end

  Contracts["server-contracts<br/>RequirePermission / Principal"]
  App["AuthExtension<br/>注册全局 Guard"]

  Auth -- "UserService" --> User
  Auth -- "RoleService / MenuService" --> Rbac
  Auth -- "AuthzSnapshotService" --> Authz
  User -- "RoleEntity / ParamConfig" --> Rbac
  Rbac -- "快照读取" --> Authz
  Rbac -- "装饰器与类型" --> Contracts
  Auth -- "装饰器与类型" --> Contracts
  App -- "JwtAuthGuard / RbacGuard" --> Auth
  App -- "权限校验" --> Authz
:::

边界：

- `auth` 负责“你是谁”：登录、Token、JWT、当前用户、全局 Guard；
- `rbac` 负责“你能做什么”：用户、角色、部门、菜单、权限；
- `auth` 的 `AuthService` 直接依赖 `UserService`、`RoleService`、`MenuService`；
- `rbac` 的 Controller 只使用 `@RequirePermission`，不 import auth 的 Guard；
- 全局 Guard 由 `AuthExtension` 注册，因此对所有模块生效。

没有单独的 `server-auth` / `server-rbac` 包，也没有 auth/rbac 的包级循环。

## 5. 组合根

`main.ts` 只做三件事：

1. 选择运行哪些模块；
2. 提供基础设施配置；
3. 创建 Nest 应用。

```ts
const whale = createWhaleApp({
  baseModule: AppModule,
  adapter: fastifyApp,
})

whale.use(RbacExtension)
whale.use(LogExtension)
whale.use(DictExtension)
whale.use(createAuthExtension(authExtensionOptions))
whale.use(TodoExtension)

const app = await whale.create<NestFastifyApplication>()
```

`AppModule` 只保留框架基础能力：

```text
ConfigModule
ClsModule
CoreModule
DatabaseModule
RbacHttpModule
HealthModule
```

它不是业务层，也不包含业务 Controller。

## 6. 请求链路

:::mermaid
sequenceDiagram
  participant Client as 客户端
  participant Jwt as JwtAuthGuard
  participant Rbac as RbacGuard
  participant Ctrl as TodoController
  participant DB as TodoRepository

  Client->>Jwt: GET /api/extensions/todo
  Jwt->>Jwt: 解析 token / 当前用户 / audience
  Jwt->>Rbac: request.user
  Rbac->>Rbac: 校验 extension:todo:list
  Rbac-->>Ctrl: allow
  Ctrl->>DB: 查询
  DB-->>Ctrl: list
  Ctrl-->>Client: 200
:::

## 7. 共享库

| 包 | 职责 |
| --- | --- |
| `server-common` | 常量、DTO、异常、工具、分页、env |
| `server-contracts` | 权限 key、`Principal`、`@RequirePermission`、扩展协议 |
| `server-core` | `createWhaleApp`、`WhaleApplication`、扩展注册 |
| `server-db-core` | `BaseEntity`、`BaseRepository`、唯一性约束 |
| `server-db-mysql` / `server-db-postgres` | 数据库连接模块 |
| `server-db-redis` | Redis 连接模块 |

这些是库，不是应用模块。

它们可以被模块依赖，但不应反向依赖某个业务模块。

## 8. 设计原则

1. **模块即应用切片**：每个模块拥有自己的 API、服务和权限声明。
2. **模块同级**：auth、rbac、dict、log、todo 可以相互组合和依赖。
3. **组合根不是层**：`main.ts` 只负责组装，不承载业务。
4. **权限跟 API 走**：每个模块声明自己的权限字段。
5. **不区分 admin/client 的模块**：业务模块只提供 API，访问差异由权限和 audience 决定。
6. **共享库不反向依赖业务模块**。
