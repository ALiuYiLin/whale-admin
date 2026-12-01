import { forwardRef, Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { SseRepository } from '~/modules/sse/repositories/sse.repository'
import { SseService } from '~/modules/sse/services/sse.service'
import { MenuEntity } from '~/modules/system/menu/entities/menu.entity'

import { MenuModule } from '~/modules/system/menu/menu.module'
import { RoleController } from '~/modules/system/role/controllers/role.controller'

import { RoleEntity } from '~/modules/system/role/entities/role.entity'
import { RoleRepository } from '~/modules/system/role/repositories/role.repository'
import { RoleService } from '~/modules/system/role/services/role.service'
import { UserEntity } from '~/modules/user/entities/user.entity'

const repositories = [RoleRepository]
const providers = [RoleService, SseService, SseRepository]

@Module({
  imports: [
    TypeOrmModule.forFeature([RoleEntity, MenuEntity, UserEntity]),
    forwardRef(() => MenuModule),
  ],
  controllers: [RoleController],
  providers: [...repositories, ...providers],
  exports: [TypeOrmModule, ...repositories, ...providers],
})
export class RoleModule {}
