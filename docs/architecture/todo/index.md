<script>
import { Mermaid } from '../../.vitepress-react/components/Mermaid.tsx'
</script>

# todo 模块

`@whale-admin/server-todo` 演示一个业务扩展如何独立拥有路由、实体、仓储、服务和权限。

## 0. 模块定位

Todo 是**同级应用模块**，不区分 admin 还是 client：

- 同一个 `/api/extensions/todo` 可以同时服务后台和客户端；
- 模块只负责提供业务 API 和权限字段；
- 是否可访问由全局 `JwtAuthGuard` + `RbacGuard` 决定；
- 同一个权限码可以通过 `audience` 适配不同应用，不需要复制 Todo 逻辑。

```ts
export const TODO_PERMISSIONS = {
  LIST: 'extension:todo:list',
  CREATE: 'extension:todo:create',
  UPDATE: 'extension:todo:update',
  DELETE: 'extension:todo:delete',
} as const
```

## 1. 模块结构

```text
packages/server-todo/src/
├── extension.ts
├── module.ts
├── controller.ts
├── service.ts
├── repository.ts
├── entity.ts
└── permissions.ts
```

:::mermaid
flowchart LR
  Ext["TodoExtension"] --> Module["ExtensionTodoModule"]
  Module --> Controller["TodoController"]
  Module --> Service["TodoService"]
  Module --> Repo["TodoRepository"]
  Repo --> Entity["ExtensionTodoEntity"]
  Controller --> Perm["@RequirePermission"]
  Entity --> DB["ext_todo"]
:::

## 2. 扩展声明

```ts
export const TodoExtension = defineExtension({
  name: 'todo',
  module: ExtensionTodoModule,
  prefix: 'extensions/todo',
  permissions: [
    { code: 'extension:todo:list', name: 'Todo 列表', group: 'extension', audience: 'admin' },
    { code: 'extension:todo:create', name: '新增 Todo', group: 'extension', audience: 'admin' },
    { code: 'extension:todo:update', name: '更新 Todo', group: 'extension', audience: 'admin' },
    { code: 'extension:todo:delete', name: '删除 Todo', group: 'extension', audience: 'admin' },
  ],
})
```

## 3. API

| 方法 | 路径 | 权限 |
| --- | --- | --- |
| GET | `/api/extensions/todo` | `extension:todo:list` |
| POST | `/api/extensions/todo` | `extension:todo:create` |
| PATCH | `/api/extensions/todo/:id` | `extension:todo:update` |
| DELETE | `/api/extensions/todo/:id` | `extension:todo:delete` |

## 4. 注册

```ts
whale.use(TodoExtension)
```

启动时 `PermissionSyncService` 会把扩展权限写入 `iam_permission`。

## 5. 数据库设计

[todo 数据库设计](./db.md)

## 6. 权限与 audience

管理员默认放行；普通角色需要 `iam_role_permission` 中存在对应权限码，否则返回 `1102`。

如果客户端也需要 Todo，可以声明 `audience: 'client'`，不需要复制 Todo 模块。
