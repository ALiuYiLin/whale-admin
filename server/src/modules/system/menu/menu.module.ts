import { forwardRef, Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { SseRepository } from '~/modules/sse/repositories/sse.repository'
import { SseService } from '~/modules/sse/services/sse.service'
import { MenuEntity } from '~/modules/system/menu/entities/menu.entity'

import { RoleEntity } from '~/modules/system/role/entities/role.entity'
import { UserEntity } from '~/modules/user/entities/user.entity'

import { RoleModule } from '../role/role.module'
import { MenuController } from './controllers/menu.controller'
import { MenuRepository } from './repositories/menu.repository'
import { MenuService } from './services/menu.service'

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
