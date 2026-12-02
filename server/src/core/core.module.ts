import { Global, Module } from '@nestjs/common'
import { ThrottlerModule } from '@nestjs/throttler'

import { RedisModule } from '~/core/cache/redis.module'
import { HttpClientModule } from '~/core/http-client/http-client.module'
import { LoggerModule } from '~/core/logger/logger.module'

@Global()
@Module({
  imports: [
    LoggerModule.forRoot(),
    HttpClientModule,
    ThrottlerModule.forRoot([
      {
        limit: 20,
        ttl: 60000,
      },
    ]),
    RedisModule,
  ],
  exports: [HttpClientModule, RedisModule],
})
export class CoreModule {}
