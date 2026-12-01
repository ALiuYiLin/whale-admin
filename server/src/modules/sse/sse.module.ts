import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { RoleEntity } from '~/modules/system/role/entities/role.entity'
import { UserEntity } from '~/modules/user/entities/user.entity'

import { OnlineModule } from '../system/online/online.module'

import { SseController } from './controllers/sse.controller'
import { SseRepository } from './repositories/sse.repository'
import { SseService } from './services/sse.service'

@Module({
  imports: [OnlineModule, TypeOrmModule.forFeature([RoleEntity, UserEntity])],
  controllers: [SseController],
  providers: [SseService, SseRepository],
  exports: [SseService],
})
export class SseModule {}
