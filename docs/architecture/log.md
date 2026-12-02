<script>
import { Mermaid } from '../.vitepress-react/components/Mermaid.tsx'
</script>

# 日志模块 log

`@whale-admin/server-log` 是独立的同级应用模块，负责登录日志和验证码日志。

## 0. 模块定位

- 拥有 `/api/log/login/list`、`/api/log/captcha/list`；
- 保留 `/api/system/log/*` 兼容路径；
- 登录日志由 auth 登录流程写入；
- 验证码日志由图片验证码服务写入；
- 依赖 `server-access` 的 `UserModule`，用于登录日志关联用户实体。

## 1. 目录结构

```text
packages/server-log/src/
├── log.module.ts
├── log.extension.ts
└── log/
    ├── controllers/
    ├── dto/
    ├── entities/
    │   ├── login-log.entity.ts
    │   └── captcha-log.entity.ts
    ├── models/
    ├── repositories/
    └── services/
        ├── login-log.service.ts
        └── captcha-log.service.ts
```

## 2. 模块组成

:::mermaid
flowchart LR
  Ext["createLogExtension"] --> Log["LogModule"]
  Log --> C["LogController"]
  Log --> LS["LoginLogService"]
  Log --> CS["CaptchaLogService"]
  LS --> LR["LoginLogRepository"]
  CS --> CR["CaptchaLogRepository"]
  Log --> User["UserModule"]
:::

## 3. API

| 方法 | 新路径 | 兼容路径 | 权限 |
| --- | --- | --- | --- |
| GET | `/api/log/login/list` | `/api/system/log/login/list` | `system:log:login:list` |
| GET | `/api/log/captcha/list` | `/api/system/log/captcha/list` | `system:log:captcha:list` |

## 4. 扩展注册

```ts
export function createLogExtension() {
  return defineExtension({
    name: 'log',
    module: LogModule,
  })
}
```

`main.ts`：

```ts
whale.use(createLogExtension())
```

AuthExtension 内部也 import `LogModule`，用于注入登录日志和验证码日志服务；Nest 会复用同一个静态模块。

## 5. 数据表

```text
sys_login_log
sys_captcha_log
```

登录日志包含 uid、IP、UA、登录时间；验证码日志包含账号、验证码、provider、IP。

## 6. 边界

- log 只负责日志查询和写入；
- 不负责用户、角色、权限判断；
- 不依赖 auth 实现，只依赖 `@whale-admin/server-access` 的 UserModule；
- 兼容 `/api/system/log/*` 路径。
