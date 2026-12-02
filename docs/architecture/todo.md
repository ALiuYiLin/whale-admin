<script>
import { Mermaid } from '../.vitepress-react/components/Mermaid.tsx'
</script>

# Todo 扩展示例

`@whale-admin/server-todo` 演示一个业务扩展如何独立拥有路由、实体、仓储、服务和权限。

## 0. 模块定位

Todo 是**同级应用模块**，不区分 admin 还是 client：

- 同一个 `/api/todo` 可以同时服务后台和客户端；
- 模块只负责提供业务 API 和权限字段；
- 是否可访问由 auth 的 Guard + RBAC 权限决定；
- 同一个权限码可以通过 `audience` 适配不同应用，不需要复制 Todo 逻辑。

```ts
export const TODO_PERMISSIONS = {
  LIST: 'extension:todo:list',
  CREATE: 'extension:todo:create',
  UPDATE: 'extension:todo:update',
  DELETE: 'extension:todo:delete',
} as const
```

Controller：

```ts
@Get()
@RequirePermission(TODO_PERMISSIONS.LIST)
list() {
  return this.service.list()
}
```

## 1. 模块结构

:::mermaid
flowchart LR
  Ext["TodoExtension"] --> Module["ExtensionTodoModule"]
  Module --> Controller["TodoController"]
  Module --> Service["TodoService"]
  Module --> Repo["TodoRepository"]
  Repo --> Entity["ExtTodoEntity"]
  Controller --> Perm["@RequirePermission"]
  Entity --> DB["ext_todo"]
:::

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

## 3. 注册流程

:::mermaid
sequenceDiagram
  participant Main as main.ts
  participant Whale as createWhaleApp
  participant Root as RootModule
  participant Todo as ExtensionTodoModule
  participant Sync as PermissionSyncService

  Main->>Whale: use(TodoExtension)
  Main->>Whale: create()
  Whale->>Root: imports ExtensionTodoModule
  Root->>Todo: 初始化 Controller/Service/Repository
  Root->>Sync: 启动同步
  Sync->>Sync: 写入 extension:todo:* 权限
:::

```ts
const whale = createWhaleApp({
  baseModule: AppModule,
  adapter: fastifyApp,
})

whale.use(TodoExtension)

const app = await whale.create<NestFastifyApplication>()
```

## 4. Nest 模块

```ts
@Module({
  imports: [TypeOrmModule.forFeature([ExtTodoEntity])],
  controllers: [TodoController],
  providers: [TodoRepository, TodoService],
})
export class ExtensionTodoModule {}
```

`autoLoadEntities: true` 会自动加载扩展实体，不需要修改宿主实体清单。

## 5. Controller

```ts
@Controller('extensions/todo')
export class TodoController {
  constructor(private readonly service: TodoService) {}

  @Get()
  @RequirePermission(TODO_PERMISSIONS.LIST)
  list() {
    return this.service.list()
  }

  @Post()
  @RequirePermission(TODO_PERMISSIONS.CREATE)
  create(@Body() body: { title: string }) {
    return this.service.create(body)
  }
}
```

## 6. 数据表

```sql
CREATE TABLE ext_todo (
  id int NOT NULL AUTO_INCREMENT,
  title varchar(255) NOT NULL,
  completed tinyint NOT NULL DEFAULT 0,
  created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
    ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id)
);
```

## 7. 接口与权限

| 方法 | 路径 | 权限 |
| --- | --- | --- |
| GET | `/api/extensions/todo` | `extension:todo:list` |
| POST | `/api/extensions/todo` | `extension:todo:create` |
| PATCH | `/api/extensions/todo/:id` | `extension:todo:update` |
| DELETE | `/api/extensions/todo/:id` | `extension:todo:delete` |

## 8. 请求链路

:::mermaid
flowchart LR
  Req["GET /api/extensions/todo"] --> Jwt["JwtAuthGuard"]
  Jwt --> Rbac["RbacGuard"]
  Rbac --> Meta["@RequirePermission<br/>extension:todo:list"]
  Meta --> Ctrl["TodoController"]
  Ctrl --> Svc["TodoService"]
  Svc --> Repo["TodoRepository"]
  Repo --> Table["ext_todo"]
:::

## 9. 验证

管理员：

```text
GET /api/extensions/todo -> 200
```

普通角色未授权：

```text
GET /api/extensions/todo -> code 1102
```

在角色表单中勾选「扩展权限」后：

```text
GET /api/extensions/todo -> 200
```

## 10. 扩展清单

- [ ] 唯一 `name`
- [ ] `module` 注册自己的 Controller
- [ ] 实体通过 `TypeOrmModule.forFeature` 注册
- [ ] 权限码带 audience
- [ ] Controller 使用 `@RequirePermission`
- [ ] 在启动文件中 `app.use()`
- [ ] 运行 `pnpm build:server-packages`
