<script>
import { Mermaid } from '../.vitepress-react/components/Mermaid.tsx'
</script>

# 数据库适配

数据库包只提供连接、事务和仓储基类，不拥有任何业务实体。

## 1. 分层

:::mermaid
flowchart TB
  App["apps/*-api"] --> DbCore["server-db-core"]
  DbCore --> Mysql["server-db-mysql"]
  DbCore --> Postgres["server-db-postgres"]
  App --> Redis["server-db-redis"]

  User["server-user"] --> DbCore
  Rbac["server-rbac"] --> DbCore
  Auth["server-auth"] --> DbCore
  Authz["server-authorization"] --> DbCore
  Todo["server-todo"] --> DbCore
  Dict["server-dict"] --> DbCore
  Log["server-log"] --> DbCore
:::

## 2. 包职责

| 包 | 职责 |
| --- | --- |
| `server-db-core` | `BaseEntity`、`BaseRepository`、唯一性约束、数据库适配接口 |
| `server-db-mysql` | `MysqlDatabaseModule.forRoot()` |
| `server-db-postgres` | `PostgresDatabaseModule.forRoot()` |
| `server-db-redis` | `RedisDatabaseModule.forRoot()`、`REDIS_CLIENT` |

## 3. MySQL

```ts
import { MysqlDatabaseModule } from '@whale-admin/server-db-mysql'

@Module({
  imports: [
    MysqlDatabaseModule.forRoot({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      autoLoadEntities: true,
    }),
  ],
})
export class DatabaseModule {}
```

## 4. PostgreSQL

```ts
import { PostgresDatabaseModule } from '@whale-admin/server-db-postgres'

@Module({
  imports: [
    PostgresDatabaseModule.forRoot({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      autoLoadEntities: true,
    }),
  ],
})
export class DatabaseModule {}
```

## 5. Redis

```ts
import { RedisDatabaseModule } from '@whale-admin/server-db-redis'

@Module({
  imports: [
    RedisDatabaseModule.forRoot({
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
    }),
  ],
})
export class CacheModule {}
```

## 6. 扩展实体

扩展只依赖 `server-db-core` 的仓储基类：

```ts
@Injectable()
export class TodoRepository extends BaseRepository<TodoEntity> {
  constructor(
    @InjectRepository(TodoEntity)
    repository: Repository<TodoEntity>,
  ) {
    super(repository)
  }
}
```

实体由扩展自己通过 `TypeOrmModule.forFeature()` 注册。

## 7. Serverless 连接池

:::mermaid
flowchart LR
  FC["FC Instance"] --> Pool["小连接池"]
  Pool --> Proxy["RDS Proxy / PgBouncer"]
  Proxy --> DB["MySQL / PostgreSQL"]
:::

建议：

- 每实例连接池保持小规模；
- 使用 RDS Proxy / PgBouncer；
- 不在冷启动执行迁移；
- 事务不要跨请求持有；
- 迁移放到部署任务。
