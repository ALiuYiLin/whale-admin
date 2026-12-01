import { forwardRef, Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { SseRepository } from '~/modules/sse/repositories/sse.repository'
import { SseService } from '~/modules/sse/services/sse.service'
import { MenuController } from '~/modules/system/menu/controllers/menu.controller'

import { MenuEntity } from '~/modules/system/menu/entities/menu.entity'
import { MenuRepository } from '~/modules/system/menu/repositories/menu.repository'

import { MenuService } from '~/modules/system/menu/services/menu.service'
import { RoleEntity } from '~/modules/system/role/entities/role.entity'
import { RoleModule } from '~/modules/system/role/role.module'
import { UserEntity } from '~/modules/user/entities/user.entity'

const repositories = [MenuRepository]
const providers = [MenuService, SseService, SseRepository]

@Module({
  imports: [
    TypeOrmModule.forFeature([MenuEntity, RoleEntity, UserEntity]),
    forwardRef(() => RoleModule),
  ],
  controllers: [MenuController],
  providers: [...repositories, ...providers],
  exports: [TypeOrmModule, ...repositories, ...providers],
})
export class MenuModule {}
