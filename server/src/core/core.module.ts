import { Global, Module } from '@nestjs/common'
import { ThrottlerModule } from '@nestjs/throttler'

import { RedisModule } from '~/core/cache/redis.module'
import { HelperModule } from '~/core/helper/helper.module'
import { HttpClientModule } from '~/core/http-client/http-client.module'
import { LoggerModule } from '~/core/logger/logger.module'
import { MailerModule } from '~/core/mailer/mailer.module'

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
    MailerModule,
    HelperModule,
  ],
  exports: [HttpClientModule, MailerModule, RedisModule, HelperModule],
})
export class CoreModule {}
