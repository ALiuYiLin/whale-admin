import { forwardRef, Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { MenuEntity } from '~/modules/system/menu/entities/menu.entity'
import { RoleEntity } from '~/modules/system/role/entities/role.entity'

import { MenuModule } from '../menu/menu.module'
import { RoleController } from './controllers/role.controller'
import { RoleRepository } from './repositories/role.repository'
import { RoleService } from './services/role.service'

const repositories = [RoleRepository]
const providers = [RoleService]

@Module({
  imports: [
    TypeOrmModule.forFeature([RoleEntity, MenuEntity]),
    forwardRef(() => MenuModule),
  ],
  controllers: [RoleController],
  providers: [...repositories, ...providers],
  exports: [TypeOrmModule, ...repositories, ...providers],
})
export class RoleModule {}
