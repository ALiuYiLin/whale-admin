import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { AccessTokenEntity } from '~/modules/auth/entities/access-token.entity'
import { AccessTokenRepository } from '~/modules/auth/repositories/access-token.repository'
import { DeptEntity } from '~/modules/system/dept/entities/dept.entity'
import { MenuModule } from '~/modules/system/menu/menu.module'
import { ParamConfigModule } from '~/modules/system/param-config/param-config.module'
import { RoleEntity } from '~/modules/system/role/entities/role.entity'

import { RoleModule } from '~/modules/system/role/role.module'

import { UserController } from '~/modules/user/controllers/user.controller'
import { UserEntity } from '~/modules/user/entities/user.entity'
import { UserRepository } from '~/modules/user/repositories/user.repository'
import { UserService } from '~/modules/user/services/user.service'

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
