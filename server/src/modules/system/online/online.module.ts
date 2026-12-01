import { forwardRef, Module } from '@nestjs/common'

import { AuthModule } from '~/modules/auth/auth.module'

import { SseModule } from '~/modules/sse/sse.module'

import { OnlineController } from '~/modules/system/online/controllers/online.controller'

import { OnlineService } from '~/modules/system/online/services/online.service'
import { UserModule } from '~/modules/user/user.module'

const providers = [OnlineService]

@Module({
  imports: [
    UserModule,
    AuthModule,
    forwardRef(() => SseModule),
  ],
  controllers: [OnlineController],
  providers,
  exports: [...providers],
})
export class OnlineModule {}
