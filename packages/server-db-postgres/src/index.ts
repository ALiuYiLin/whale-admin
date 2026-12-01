import type { DynamicModule } from '@nestjs/common'
import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import type { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions'

export type PostgresOptions = Omit<PostgresConnectionOptions, 'type'>

@Module({})
export class PostgresDatabaseModule {
  static forRoot(options: PostgresOptions): DynamicModule {
    return {
      module: PostgresDatabaseModule,
      imports: [
        TypeOrmModule.forRoot({
          ...options,
          type: 'postgres',
        }),
      ],
      exports: [TypeOrmModule],
    }
  }
}
