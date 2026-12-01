import { forwardRef, Module } from '@nestjs/common'

import { ServeController } from '~/modules/system/serve/controllers/serve.controller'

import { ServeService } from '~/modules/system/serve/services/serve.service'
import { SystemModule } from '~/modules/system/system.module'

const providers = [ServeService]

@Module({
  imports: [forwardRef(() => SystemModule)],
  controllers: [ServeController],
  providers: [...providers],
  exports: [...providers],
})
export class ServeModule {}
