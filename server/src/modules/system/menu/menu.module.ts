import { forwardRef, Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { MenuEntity } from '~/modules/system/menu/entities/menu.entity'

import { RoleModule } from '../role/role.module'
import { MenuController } from './controllers/menu.controller'
import { MenuRepository } from './repositories/menu.repository'
import { MenuService } from './services/menu.service'

const repositories = [MenuRepository]
const providers = [MenuService]

@Module({
  imports: [
    TypeOrmModule.forFeature([MenuEntity]),
    forwardRef(() => RoleModule),
  ],
  controllers: [MenuController],
  providers: [...repositories, ...providers],
  exports: [TypeOrmModule, ...repositories, ...providers],
})
export class MenuModule {}
