import { BullModule } from '@nestjs/bull'
import { Global, Module } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

import { ConfigKeyPaths, IRedisConfig } from '~/config/index'

@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<ConfigKeyPaths>) => ({
        redis: configService.get<IRedisConfig>('redis'),
      }),
    }),
  ],
  exports: [BullModule],
})
export class QueueModule {}
