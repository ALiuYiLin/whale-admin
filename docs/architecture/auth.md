<script>
import { Mermaid } from '../.vitepress-react/components/Mermaid.tsx'
</script>

# 认证模块 auth

`auth` 位于：

```text
packages/server-access/src/auth
```

它是 `server-access` 包内的一个应用模块，负责“你是谁”：登录、Token、验证码、JWT 认证和接口权限守卫。

## 0. 模块定位

- 拥有 `/api/auth/*`、`/api/account/*`；
- 拥有 `JwtAuthGuard`、`RbacGuard`、`@Public`、`@AllowAnon`、`@RequirePermission` 的运行时执行；
- 直接依赖 `rbac` 的 `UserService`、`RoleService`、`MenuService`；
- 不负责用户 CRUD、角色、菜单，这些在 `rbac`；
- 不再保留用户/账户/角色/菜单领域端口。

## 1. 目录结构

```text
packages/server-access/src/auth/
├── auth.module.ts
├── auth.service.ts
├── auth.ports.ts
├── captcha.service.ts
├── token.service.ts
├── jwt-auth.guard.ts
├── jwt.strategy.ts
├── controllers/
│   ├── auth.controller.ts
│   ├── account.controller.ts
│   └── captcha.controller.ts
├── dto/
├── entities/
│   ├── access-token.entity.ts
│   └── refresh-token.entity.ts
├── repositories/
│   ├── access-token.repository.ts
│   └── refresh-token.repository.ts
└── decorators/
```

宿主编排：

```text
server/src/modules/access/auth/
├── auth.module.ts              # createAuthExtension
├── auth-port.providers.ts      # 基础设施端口适配
└── auth-runtime.providers.ts   # JWT / Guard 运行时
```

## 2. API

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/auth/login` | 账号密码登录 |
| POST | `/api/auth/register` | 注册 |
| GET | `/api/auth/captcha/img` | 图片验证码 |
| GET | `/api/account/profile` | 当前用户资料 |
| GET | `/api/account/menus` | 当前用户菜单 |
| GET | `/api/account/permissions` | 当前用户权限码 |
| PUT | `/api/account/update` | 更新账户资料 |
| POST | `/api/account/password` | 修改密码 |
| GET | `/api/account/logout` | 登出 |

邮件验证码相关接口与 `MailerModule` 已移除。

## 3. 直接依赖 RBAC

`AuthService` 直接注入：

```ts
constructor(
  private readonly userService: UserService,
  private readonly roleService: RoleService,
  private readonly menuService: MenuService,
  private readonly tokenService: TokenService,
  ...
) {}
```

登录时：

```text
UserService.findUserByUserName
  -> RoleService.getRoleIdsByUser
  -> RoleService.getRoleValues
  -> TokenService.generateAccessToken
  -> MenuService.getPermissions
  -> 写入权限缓存
  -> LoginLogService.create
```

`TokenService` 也需要 `RoleService` 来刷新角色。

## 4. Redis Principal 与内存快照

JwtAuthGuard 不再每请求查用户表、角色表、token 表。

`	ext
auth:principal:{uid}
` 

包含：

- roles；
- status；
- passwordVersion；
- tokenVersion；
- policyVersion。

请求时一次 MGET 读取 principal + token 黑名单（单端登录时再带当前 token），随后权限判断走内存角色快照。

## 5. 端口边界

领域端口已经删除。auth 只保留基础设施端口：

| 端口 | 用途 | 适配器 |
| --- | --- | --- |
| `AUTH_LOGIN_LOG_PORT` | 登录日志 | `LoginLogService` |
| `AUTH_CAPTCHA_LOG_PORT` | 验证码日志 | `CaptchaLogService` |
| `AUTH_CACHE_PORT` | Redis 缓存 | ioredis |
| `AUTH_TOKEN_STORE_PORT` | access/refresh token 存储 | Token Repository |

另有运行时 token：

```text
AUTH_STRATEGY_OPTIONS
AUTH_PRINCIPAL_READER
AUTH_GUARD_RUNTIME
AUTH_ERROR_FACTORY
AUTH_SECURITY_OPTIONS
```

这些不是领域端口，而是 auth 模块的运行时配置/策略。

## 6. AuthExtension

宿主编排文件：

```ts
// server/src/modules/access/auth/auth.module.ts
export function createAuthExtension() {
  return defineExtension({
    name: 'auth',
    module: createAuthModule(),
  })
}
```

`createAuthModule()` 内注册：

```ts
providers: [
  ...authRuntimeProviders,
  ...authPortProviders,
  { provide: APP_GUARD, useClass: JwtAuthGuard },
  { provide: APP_GUARD, useClass: RbacGuard },
]
```

全局 Guard 由 AuthExtension 自己携带，所以 `AppModule` 不再注册 `JwtAuthGuard` / `RbacGuard`。

## 7. 登录流程

:::mermaid
sequenceDiagram
  participant C as Client
  participant AC as AuthController
  participant AS as AuthService
  participant US as UserService
  participant RS as RoleService
  participant MS as MenuService
  participant TS as TokenService
  participant R as Redis
  participant L as LoginLogService

  C->>AC: POST /api/auth/login
  AC->>AS: login(username, password, ip, ua)
  AS->>US: findUserByUserName
  US-->>AS: user
  AS->>RS: getRoleIdsByUser / getRoleValues
  AS->>TS: generateAccessToken(uid, roles)
  AS->>R: 缓存 token / 密码版本
  AS->>MS: getPermissions(uid, audience)
  AS->>R: 缓存权限
  AS->>L: create(uid, ip, ua)
  AS-->>AC: accessToken
  AC-->>C: 200
:::

## 8. JWT 与 audience

配置：

```ini
AUTH_AUDIENCE = admin
```

- 登录签发的 JWT 包含 `aud`；
- `JwtStrategy` 校验 `payload.aud === AUTH_AUDIENCE`；
- 非当前端 token 返回 `1101`；
- 权限查询使用 `iam_permission.audience` 过滤；
- 同一个 auth 模块可以服务 `admin` 或 `client`，通过配置切换。

## 9. 边界

- auth 不负责用户 CRUD、角色、菜单；
- auth 不直接依赖 server 的私有领域端口；
- auth 与 rbac 在同一个 `server-access` 包内，避免包级循环；
- 其他模块只依赖 `server-contracts` 的权限装饰器和类型，不 import auth 实现。
