import type { Provider } from '@nestjs/common'
import { Global, Module } from '@nestjs/common'

import { CronService } from '~/core/helper/cron.service'
import { QQService } from '~/core/helper/qq.service'

const providers: Provider[] = [
  CronService,
  QQService,
]

@Global()
@Module({
  imports: [],
  providers,
  exports: providers,
})
export class HelperModule {}
