<script>
import { Mermaid } from '../../.vitepress-react/components/Mermaid.tsx'
</script>

# dict 数据库设计

## 1. ER 图

:::mermaid
erDiagram
  SYS_DICT_TYPE ||--o{ SYS_DICT_ITEM : contains

  SYS_DICT_TYPE {
    int id PK
    varchar code UK
    varchar name
    tinyint status
    varchar remark
  }
  SYS_DICT_ITEM {
    int id PK
    int type_id FK
    varchar label
    varchar value
    int order
    tinyint status
    varchar remark
  }
:::

## 2. sys_dict_type

| 字段 | 说明 |
| --- | --- |
| `id` | 主键 |
| `code` | 字典类型编码，唯一 |
| `name` | 名称 |
| `status` | `1` 启用，`0` 停用 |
| `remark` | 备注 |
| `created_at` / `updated_at` | 时间 |
| `create_by` / `update_by` | 操作人 |

## 3. sys_dict_item

| 字段 | 说明 |
| --- | --- |
| `id` | 主键 |
| `type_id` | 字典类型 |
| `label` | 展示文本 |
| `value` | 值 |
| `order` / `orderNo` | 排序 |
| `status` | `1` 启用，`0` 停用 |
| `remark` | 备注 |
| `created_at` / `updated_at` | 时间 |

## 4. 约束

- `type_id` 外键指向 `sys_dict_type.id`，删除类型时级联删除字典项；
- 同一类型下 `value` 应保持唯一；
- 字典项列表必须按 `typeId` 查询，避免全表扫描。

## 5. 与权限的关系

字典权限使用 `iam_permission` 中的独立权限码：

```text
system:dict-type:list
system:dict-type:create
system:dict-item:list
```

菜单不参与字典权限生成。
