<script>
import { Mermaid } from '../.vitepress-react/components/Mermaid.tsx'
</script>

# 认证模块 auth

`@whale-admin/server-auth` 负责“你是谁”：登录、Token、验证码、JWT 认证和账户 API。

## 1. 模块组成

:::mermaid
flowchart LR
  subgraph API["认证 API"]
    AuthC["AuthController"]
    AccountC["AccountController"]
    CaptchaC["CaptchaController"]
    EmailC["EmailController"]
  end

  subgraph Service["认证服务"]
    AuthS["AuthService"]
    TokenS["TokenService"]
    CaptchaS["CaptchaService"]
  end

  subgraph Runtime["运行时"]
    Strategy["JwtStrategy"]
    Guard["JwtAuthGuard"]
  end

  subgraph Ports["领域端口"]
    UserPort["AUTH_USER_PORT"]
    RolePort["AUTH_ROLE_PORT"]
    MenuPort["AUTH_MENU_PORT"]
    LogPort["AUTH_LOGIN_LOG_PORT"]
    CachePort["AUTH_CACHE_PORT"]
    TokenStore["AUTH_TOKEN_STORE_PORT"]
    AccountPort["AUTH_ACCOUNT_PORT"]
    MailPort["AUTH_MAIL_PORT"]
  end

  AuthC --> AuthS
  AuthC --> CaptchaS
  AccountC --> AuthS
  AccountC --> AccountPort
  CaptchaC --> CachePort
  EmailC --> MailPort

  AuthS --> TokenS
  AuthS --> UserPort
  AuthS --> RolePort
  AuthS --> MenuPort
  AuthS --> LogPort
  AuthS --> CachePort
  TokenS --> TokenStore
  Strategy --> UserPort
  Strategy --> RolePort
  Guard --> CachePort
:::

## 2. 模块注册

```ts
AuthModule.forRoot({
  imports: [
    JwtModule.registerAsync(...),
    UserModule,
    RoleModule,
    MenuModule,
    LogModule,
  ],
  providers: [
    ...authRuntimeProviders,
    ...authPortProviders,
  ],
  exports: [
    AUTH_STRATEGY_OPTIONS,
    AUTH_GUARD_RUNTIME,
    RBAC_CHECKER,
  ],
})
```

`AuthModule` 内部会注册：

- 4 个 Controller；
- `AuthService` / `TokenService` / `CaptchaService`；
- `JwtStrategy`；
- access/refresh token Entity 与 Repository。

## 3. 登录流程

:::mermaid
sequenceDiagram
  participant U as 用户
  participant API as AuthController
  participant Captcha as CaptchaService
  participant Auth as AuthService
  participant User as AuthUserPort
  participant Role as AuthRolePort
  participant Token as TokenService
  participant Cache as Redis

  U->>API: username / password / captcha
  API->>Captcha: checkImgCaptcha()
  Captcha->>Cache: 读取并删除验证码
  API->>Auth: login()
  Auth->>User: findByUsername()
  Auth->>Auth: md5(password + psalt)
  Auth->>Role: 角色 ID / 角色值
  Auth->>Token: generateAccessToken()
  Token-->>Auth: accessToken + refreshToken
  Auth->>Cache: token / pv / permissions
  Auth-->>API: accessToken
  API-->>U: { token }
:::

## 4. Token 与 Audience

JWT payload：

```json
{
  "uid": 1,
  "pv": 1,
  "roles": ["admin"],
  "aud": "admin",
  "iat": 1760000000,
  "exp": 1760086400
}
```

:::mermaid
flowchart TD
  Token["JWT access token"] --> Strategy["JwtStrategy.validate"]
  Strategy --> CheckAud{"aud === AUTH_AUDIENCE?"}
  CheckAud -- 否 --> Reject["1101 登录无效"]
  CheckAud -- 是 --> User["AuthPrincipalReader<br/>用户存在且启用"]
  User --> Roles["按 audience 查询角色"]
  Roles --> Guard["JwtAuthGuard<br/>黑名单 / pv / 单端登录"]
:::

`AUTH_AUDIENCE`：

```ini
AUTH_AUDIENCE = admin
```

未来客户端应用设置 `AUTH_AUDIENCE=client`，同一套 auth 包即可服务客户端。

## 5. 认证端口

| 端口 | 作用 | server 适配 |
| --- | --- | --- |
| `AUTH_USER_PORT` | 用户查询、改密、禁用 | `UserService` |
| `AUTH_ROLE_PORT` | 用户角色 | `RoleService` |
| `AUTH_MENU_PORT` | 菜单、权限查询 | `MenuService` |
| `AUTH_LOGIN_LOG_PORT` | 登录日志 | `LoginLogService` |
| `AUTH_CAPTCHA_LOG_PORT` | 验证码日志 | `CaptchaLogService` |
| `AUTH_CACHE_PORT` | Redis 缓存 | ioredis |
| `AUTH_TOKEN_STORE_PORT` | access/refresh token 存储 | Token Repository |
| `AUTH_ACCOUNT_PORT` | 账户资料、注册、改密 | `UserService` |
| `AUTH_MAIL_PORT` | 邮箱验证码 | `MailerService` |

适配器示例：

```ts
{
  provide: AUTH_USER_PORT,
  inject: [UserService],
  useFactory: (userService: UserService) => ({
    findByUsername: username => userService.findUserByUserName(username),
    findById: uid => userService.findUserById(uid),
    forceUpdatePassword: (uid, password) =>
      userService.forceUpdatePassword(uid, password),
    forbidden: (uid, token) => userService.forbidden(uid, token),
  }),
}
```

## 6. 运行时 Token 存储

`TokenService` 不直接依赖 TypeORM，而是依赖：

```ts
AUTH_TOKEN_STORE_PORT
```

server 适配到：

```text
AccessTokenRepository
RefreshTokenRepository
```

因此包内可以独立维护 token 过期、刷新、撤销逻辑，而持久化仍由宿主决定。

## 7. 设计边界

- `server-auth` 不负责用户 CRUD、角色、菜单；
- 用户、角色、菜单通过 Port 注入；
- 认证 API 在包内，server 只提供适配器和模块组装；
- `ResourceGuard` 属于具体业务数据权限，仍在 server。
