import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { AccessTokenEntity } from '../../auth/entities/access-token.entity'
import { AccessTokenRepository } from '../../auth/repositories/access-token.repository'
import { DeptEntity } from '../dept/entities/dept.entity'
import { MenuModule } from '../menu/menu.module'
import { ParamConfigModule } from '../param-config/param-config.module'
import { RoleEntity } from '../role/entities/role.entity'

import { RoleModule } from '../role/role.module'

import { UserController } from './controllers/user.controller'
import { UserEntity } from './entities/user.entity'
import { UserRepository } from './repositories/user.repository'
import { UserService } from './services/user.service'

const repositories = [UserRepository, AccessTokenRepository]
const providers = [UserService]

@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity, RoleEntity, DeptEntity, AccessTokenEntity]),
    RoleModule,
    MenuModule,
    ParamConfigModule,
  ],
  controllers: [UserController],
  providers: [...repositories, ...providers],
  exports: [TypeOrmModule, ...repositories, ...providers],
})
export class UserModule {}
