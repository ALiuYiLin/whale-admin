import { Module } from '@nestjs/common'

import { LoggerService } from '~/core/logger/logger.service'

@Module({})
export class LoggerModule {
  static forRoot() {
    return {
      global: true,
      module: LoggerModule,
      providers: [LoggerService],
      exports: [LoggerService],
    }
  }
}
