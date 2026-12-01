<script>
import { Mermaid } from '../.vitepress-react/components/Mermaid.tsx'
</script>

# 总体架构

Whale Admin 后端按「可组合扩展模块」设计：核心只负责启动、装配和公共能力，业务能力由独立模块提供。

## 1. 分层架构

:::mermaid
flowchart TB
  subgraph Apps["应用层"]
    Admin["apps/admin-api"]
    Client["apps/client-api（未来）"]
  end

  subgraph Runtime["运行时组合"]
    Core["server-core<br/>createWhaleApp"]
    Registry["ExtensionRegistry<br/>WHALE_EXTENSIONS"]
  end

  subgraph Modules["扩展模块"]
    Auth["server-auth"]
    Rbac["server-rbac"]
    Todo["server-todo"]
  end

  subgraph Infra["基础设施"]
    Contracts["server-contracts"]
    DbCore["server-db-core"]
    DbMysql["server-db-mysql"]
    DbPg["server-db-postgres"]
    Redis["server-db-redis"]
  end

  Admin --> Core
  Client --> Core
  Core --> Registry
  Core --> Auth
  Core --> Rbac
  Core --> Todo

  Auth --> Contracts
  Rbac --> Contracts
  Todo --> Contracts
  Todo --> DbCore

  DbCore --> DbMysql
  DbCore --> DbPg
  Core --> Redis
:::

## 2. 启动期组合

`app.use()` 只负责在启动前收集模块，Nest 的模块图在 `create()` 时一次性确定。

:::mermaid
sequenceDiagram
  participant Main as main.ts
  participant Whale as WhaleApplication
  participant Nest as NestFactory
  participant Registry as ExtensionRegistry
  participant Sync as PermissionSyncService

  Main->>Whale: use(TodoExtension)
  Main->>Whale: useMiddleWares(...)
  Main->>Whale: create()
  Whale->>Nest: Root DynamicModule
  Nest->>Registry: provide WHALE_EXTENSIONS
  Nest->>Sync: onApplicationBootstrap()
  Sync->>Sync: 同步扩展权限 / 菜单权限 / 角色权限
  Nest-->>Main: NestFastifyApplication
:::

对应的启动代码：

```ts
import { createWhaleApp } from '@whale-admin/server-core'
import { TodoExtension } from '@whale-admin/server-todo'

const whale = createWhaleApp({
  baseModule: AppModule,
  adapter: fastifyApp,
  nestOptions: { bufferLogs: true, snapshot: true },
})

whale.use(TodoExtension)

const app = await whale.create<NestFastifyApplication>()
```

## 3. 请求链路

:::mermaid
flowchart LR
  Request["HTTP Request"] --> Jwt["JwtAuthGuard<br/>token / aud / 密码版本"]
  Jwt --> Rbac["RbacGuard<br/>角色 / 权限码"]
  Rbac --> Controller["Controller"]
  Controller --> Service["Service"]
  Service --> Repository["Repository"]
  Repository --> DB["MySQL / PostgreSQL"]
:::

- `JwtAuthGuard`：认证与 audience 校验；
- `RbacGuard`：接口权限码校验；
- Controller / Service / Repository：模块自己的业务分层。

## 4. 模块边界

| 层 | 负责 | 不负责 |
| --- | --- | --- |
| `apps/*-api` | 选择模块、端口适配、启动 | 业务实现 |
| `server-core` | 启动期组合、扩展注册表 | 认证/业务规则 |
| `server-auth` | 登录、Token、认证 API、认证 Guard | 用户 CRUD、菜单 |
| `server-rbac` | 权限、角色权限同步、授权 Guard | 用户登录、菜单 CRUD |
| `server-todo` | Todo 业务 | 用户、权限、菜单 |
| `server-db-*` | 连接、仓储基类 | 业务实体 |

## 5. 目录

```text
apps/
├── admin-api/
└── client-api/（未来）

packages/
├── server-contracts/
├── server-core/
├── server-auth/
├── server-rbac/
├── server-db-core/
├── server-db-mysql/
├── server-db-postgres/
├── server-db-redis/
└── server-todo/
```

## 6. 模块设计

- [认证模块 auth](/architecture/auth)
- [权限模块 rbac](/architecture/rbac)
- [Todo 扩展示例](/architecture/todo)
- [数据库适配](/architecture/database)
- [扩展机制实现细节](/architecture/mechanism)

## 7. 设计原则

1. **模块在构建期确定**：Serverless 不扫描文件系统动态加载模块。
2. **领域通过接口解耦**：包依赖 Port，不依赖宿主的 User/Role/Menu 实现。
3. **权限码是契约**：扩展声明权限，菜单只负责展示与选择。
4. **认证与授权分离**：auth 负责“你是谁”，rbac 负责“你能做什么”。
5. **模块拥有自己的数据**：实体、Repository、迁移由模块维护。
