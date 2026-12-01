import { Global, Module } from '@nestjs/common'
import { ScheduleModule } from '@nestjs/schedule'
import { ThrottlerModule } from '@nestjs/throttler'

import { RedisModule } from '~/core/cache/redis.module'
import { EventModule } from '~/core/event/event.module'
import { HelperModule } from '~/core/helper/helper.module'
import { HttpClientModule } from '~/core/http-client/http-client.module'
import { LoggerModule } from '~/core/logger/logger.module'
import { MailerModule } from '~/core/mailer/mailer.module'
import { QueueModule } from '~/core/queue/queue.module'

@Global()
@Module({
  imports: [
    LoggerModule.forRoot(),
    HttpClientModule,
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([
      {
        limit: 20,
        ttl: 60000,
      },
    ]),
    EventModule,
    RedisModule,
    MailerModule,
    HelperModule,
    QueueModule,
  ],
  exports: [HttpClientModule, MailerModule, RedisModule, HelperModule],
})
export class CoreModule {}
