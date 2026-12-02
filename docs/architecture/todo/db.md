<script>
import { Mermaid } from '../../.vitepress-react/components/Mermaid.tsx'
</script>

# todo 数据库设计

## 1. ER 图

:::mermaid
erDiagram
  EXT_TODO {
    int id PK
    varchar title
    tinyint completed
    datetime created_at
    datetime updated_at
  }
:::

Todo 是独立扩展表，不依赖 RBAC 表。

## 2. ext_todo

| 字段 | 说明 |
| --- | --- |
| `id` | 主键 |
| `title` | 标题 |
| `completed` | 是否完成 |
| `created_at` / `updated_at` | 时间 |

## 3. 权限关系

权限不存储在 `ext_todo`，而是通过：

```text
iam_permission
  code = extension:todo:list
iam_role_permission
  role_id -> permission_id
```

角色授权后，`RbacGuard` 使用内存快照判断。

## 4. 数据迁移

旧 demo 表 `todo` 已迁移到 `ext_todo` 并删除，见：

```text
server/deploy/sql/migrations/20261202_rbac_cleanup.sql
```

新旧字段映射：

```text
todo.value   -> ext_todo.title
todo.status  -> ext_todo.completed
```
