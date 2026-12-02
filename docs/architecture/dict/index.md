<script>
import { Mermaid } from '../../.vitepress-react/components/Mermaid.tsx'
</script>

# dict 模块

`@whale-admin/server-dict` 是独立的同级应用模块，负责字典类型和字典项。

## 0. 模块定位

- 拥有 `/api/dict/types`、`/api/dict/items`；
- 保留 `/api/system/dict-type`、`/api/system/dict-item` 兼容路径；
- 只依赖 `server-common`、`server-contracts`、`server-db-core`；
- 不依赖 auth/rbac 实现，只使用 `@RequirePermission` 元数据；
- 权限由全局 `JwtAuthGuard` + `RbacGuard` 执行。

## 1. 目录结构

```text
packages/server-dict/src/
├── dict.module.ts
├── dict.extension.ts
├── dict-type/
└── dict-item/
```

## 2. 模块组成

:::mermaid
flowchart LR
  Ext["createDictExtension"] --> Dict["DictModule"]
  Dict --> Type["DictTypeModule"]
  Dict --> Item["DictItemModule"]

  Type --> TypeC["DictTypeController"]
  Type --> TypeS["DictTypeService"]
  TypeS --> TypeR["DictTypeRepository"]

  Item --> ItemC["DictItemController"]
  Item --> ItemS["DictItemService"]
  ItemS --> ItemR["DictItemRepository"]
:::

## 3. API

| 方法 | 新路径 | 兼容路径 | 权限 |
| --- | --- | --- | --- |
| GET | `/api/dict/types` | `/api/system/dict-type` | `system:dict-type:list` |
| POST | `/api/dict/types` | `/api/system/dict-type` | `system:dict-type:create` |
| GET | `/api/dict/types/:id` | `/api/system/dict-type/:id` | `system:dict-type:read` |
| PUT | `/api/dict/types/:id` | `/api/system/dict-type/:id` | `system:dict-type:update` |
| DELETE | `/api/dict/types/:id` | `/api/system/dict-type/:id` | `system:dict-type:delete` |
| GET | `/api/dict/items` | `/api/system/dict-item` | `system:dict-item:list` |
| POST | `/api/dict/items` | `/api/system/dict-item` | `system:dict-item:create` |
| GET | `/api/dict/items/:id` | `/api/system/dict-item/:id` | `system:dict-item:read` |
| PUT | `/api/dict/items/:id` | `/api/system/dict-item/:id` | `system:dict-item:update` |
| DELETE | `/api/dict/items/:id` | `/api/system/dict-item/:id` | `system:dict-item:delete` |

字典项列表必须带 `typeId`：

```text
GET /api/dict/items?typeId=1&page=1&pageSize=10
```

## 4. 扩展注册

```ts
export function createDictExtension() {
  return defineExtension({
    name: 'dict',
    module: DictModule,
  })
}
```

```ts
whale.use(createDictExtension())
```

## 5. 数据库设计

[dict 数据库设计](./db.md)

## 6. 边界

- dict 不依赖 auth/rbac 包，只依赖 contracts；
- 权限装饰器不产生 auth 运行时依赖；
- 全局 Guard 由 AuthExtension 提供；
- 兼容 `/api/system/dict-*` 路径，前端可以逐步切换。
