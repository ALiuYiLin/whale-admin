import type { Provider } from '@nestjs/common'
import { Global, Module } from '@nestjs/common'

import { QQService } from '~/core/helper/qq.service'

const providers: Provider[] = [QQService]

@Global()
@Module({
  imports: [],
  providers,
  exports: providers,
})
export class HelperModule {}
