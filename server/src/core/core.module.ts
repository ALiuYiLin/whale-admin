import { Global, Module } from '@nestjs/common'
import { ScheduleModule } from '@nestjs/schedule'
import { ThrottlerModule } from '@nestjs/throttler'

import { RedisModule } from './cache/redis.module'
import { EventModule } from './event/event.module'
import { HelperModule } from './helper/helper.module'
import { HttpClientModule } from './http-client/http-client.module'
import { LoggerModule } from './logger/logger.module'
import { MailerModule } from './mailer/mailer.module'
import { QueueModule } from './queue/queue.module'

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
