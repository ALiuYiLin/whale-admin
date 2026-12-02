<script>
import { Mermaid } from '../../.vitepress-react/components/Mermaid.tsx'
</script>

# log 数据库设计

## 1. ER 图

:::mermaid
erDiagram
  SYS_USER ||--o{ SYS_LOGIN_LOG : logs

  SYS_LOGIN_LOG {
    int id PK
    int user_id FK
    varchar ip
    varchar ua
    varchar address
    varchar provider
    datetime created_at
  }
  SYS_CAPTCHA_LOG {
    int id PK
    int user_id
    varchar account
    varchar code
    varchar provider
    datetime created_at
  }
:::

`sys_login_log.user_id` 在数据库层没有强制外键；图中表示业务关联。  
`sys_captcha_log` 通过 `account` 记录邮箱/手机号，`user_id` 可为空。

## 2. sys_login_log

| 字段 | 说明 |
| --- | --- |
| `id` | 主键 |
| `user_id` | 用户 ID |
| `ip` | 登录 IP |
| `ua` | User-Agent |
| `address` | IP 归属地 |
| `provider` | 登录方式 |
| `created_at` / `updated_at` | 时间 |

写入时机：`AuthService.login()`。

## 3. sys_captcha_log

| 字段 | 说明 |
| --- | --- |
| `id` | 主键 |
| `user_id` | 用户 ID，可为空 |
| `account` | 邮箱或手机号 |
| `code` | 验证码 |
| `provider` | `email` / `sms` |
| `created_at` / `updated_at` | 时间 |

写入时机：验证码服务的 `captchaLogPort.create()`。

## 4. 索引与清理

- `sys_login_log(user_id)` 用于按用户查询；
- 按 `created_at` 建立索引，支持时间范围查询；
- 日志表应按保留周期归档或分区；
- 不要把日志表用于权限判断。

## 5. 与权限的关系

日志权限使用 `iam_permission` 中的独立权限码：

```text
system:log:login:list
system:log:captcha:list
```

菜单不再生成日志权限。
