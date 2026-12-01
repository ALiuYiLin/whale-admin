import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { SseController } from '~/modules/sse/controllers/sse.controller'
import { SseRepository } from '~/modules/sse/repositories/sse.repository'

import { SseService } from '~/modules/sse/services/sse.service'

import { OnlineModule } from '~/modules/system/online/online.module'
import { RoleEntity } from '~/modules/system/role/entities/role.entity'
import { UserEntity } from '~/modules/user/entities/user.entity'

@Module({
  imports: [OnlineModule, TypeOrmModule.forFeature([RoleEntity, UserEntity])],
  controllers: [SseController],
  providers: [SseService, SseRepository],
  exports: [SseService],
})
export class SseModule {}
