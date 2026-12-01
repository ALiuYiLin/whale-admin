import { forwardRef, Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { MenuEntity } from '~/entities/menu.entity'

import { SseService } from '~/modules/sse/services/sse.service'

import { RoleModule } from '../role/role.module'
import { MenuController } from './controllers/menu.controller'
import { MenuService } from './services/menu.service'

const providers = [MenuService, SseService]

@Module({
  imports: [
    TypeOrmModule.forFeature([MenuEntity]),

    forwardRef(() => RoleModule),
  ],
  controllers: [MenuController],
  providers: [...providers],
  exports: [TypeOrmModule, ...providers],
})
export class MenuModule {}
