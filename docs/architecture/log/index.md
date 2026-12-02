<script>
import { Mermaid } from '../../.vitepress-react/components/Mermaid.tsx'
</script>

# log 模块

`@whale-admin/server-log` 是独立的同级应用模块，负责登录日志和验证码日志。

## 0. 模块定位

- 拥有 `/api/log/login/list`、`/api/log/captcha/list`；
- 保留 `/api/system/log/*` 兼容路径；
- 登录日志由 auth 登录流程写入；
- 验证码日志由图片验证码服务写入；
- 不依赖 `server-user` / `server-rbac` / `server-auth`；登录日志通过 `sys_login_log.user_id` 直接关联用户。

## 1. 目录结构

```text
packages/server-log/src/
├── log.module.ts
├── log.extension.ts
└── log/
    ├── controllers/
    ├── dto/
    ├── entities/
    ├── models/
    ├── repositories/
    └── services/
```

## 2. 模块组成

:::mermaid
flowchart LR
  Ext["LogExtension"] --> Log["LogModule"]
  Log --> C["LogController"]
  Log --> LS["LoginLogService"]
  Log --> CS["CaptchaLogService"]
  LS --> LR["LoginLogRepository"]
  CS --> CR["CaptchaLogRepository"]
:::

## 3. API

| 方法 | 新路径 | 兼容路径 | 权限 |
| --- | --- | --- | --- |
| GET | `/api/log/login/list` | `/api/system/log/login/list` | `system:log:login:list` |
| GET | `/api/log/captcha/list` | `/api/system/log/captcha/list` | `system:log:captcha:list` |

## 4. 扩展注册

```ts
export const LogExtension = defineExtension({
  name: 'log',
  module: LogModule,
})
```

```ts
whale.use(LogExtension)
```

AuthExtension 内部也 import `LogModule`，用于注入登录日志和验证码日志服务；Nest 会复用同一个静态模块。

## 5. 数据库设计

[log 数据库设计](./db.md)

## 6. 边界

- log 只负责日志查询和写入；
- 不负责用户、角色、权限判断；
- 不依赖 auth 实现，也不反向依赖 `server-auth`；
- 兼容 `/api/system/log/*` 路径。
