import { forwardRef, Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { RoleEntity } from '~/entities/role.entity'

import { SseService } from '~/modules/sse/services/sse.service'

import { MenuModule } from '../menu/menu.module'
import { RoleController } from './controllers/role.controller'
import { RoleService } from './services/role.service'

const providers = [RoleService, SseService]

@Module({
  imports: [
    TypeOrmModule.forFeature([RoleEntity]),
    forwardRef(() => MenuModule),
  ],
  controllers: [RoleController],
  providers: [...providers],
  exports: [TypeOrmModule, ...providers],
})
export class RoleModule {}
