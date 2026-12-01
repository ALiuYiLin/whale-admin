import { Module } from '@nestjs/common'

import { OnlineModule } from '../system/online/online.module'

import { SseController } from './controllers/sse.controller'
import { SseService } from './services/sse.service'

@Module({
  imports: [OnlineModule],
  controllers: [SseController],
  providers: [SseService],
  exports: [SseService],
})
export class SseModule {}
