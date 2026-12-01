import type { DynamicModule } from '@nestjs/common'
import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import type { MysqlConnectionOptions } from 'typeorm/driver/mysql/MysqlConnectionOptions'

export type MysqlOptions = Omit<MysqlConnectionOptions, 'type'>

@Module({})
export class MysqlDatabaseModule {
  static forRoot(options: MysqlOptions): DynamicModule {
    return {
      module: MysqlDatabaseModule,
      imports: [
        TypeOrmModule.forRoot({
          ...options,
          type: 'mysql',
        }),
      ],
      exports: [TypeOrmModule],
    }
  }
}
