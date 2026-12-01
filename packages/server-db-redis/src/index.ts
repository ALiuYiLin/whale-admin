import type { DynamicModule } from '@nestjs/common'
import { Module } from '@nestjs/common'
import Redis, { type RedisOptions } from 'ioredis'

export const REDIS_CLIENT = Symbol('WHALE_REDIS_CLIENT')

@Module({})
export class RedisDatabaseModule {
  static forRoot(options: RedisOptions): DynamicModule {
    return {
      module: RedisDatabaseModule,
      providers: [
        {
          provide: REDIS_CLIENT,
          useFactory: () => new Redis(options),
        },
      ],
      exports: [REDIS_CLIENT],
    }
  }
}

export { Redis }
export type { RedisOptions }
