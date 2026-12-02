import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { ParamConfigModule } from '@whale-admin/server-rbac'
import { RoleEntity } from '@whale-admin/server-rbac'

import { DeptEntity } from '../dept/entities/dept.entity'
import { UserController } from './controllers/user.controller'
import { UserEntity } from './entities/user.entity'
import { UserRepository } from './repositories/user.repository'
import { UserService } from './services/user.service'

const repositories = [UserRepository]
const providers = [UserService]

@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity, RoleEntity, DeptEntity]),
    ParamConfigModule,
  ],
  controllers: [UserController],
  providers: [...repositories, ...providers],
  exports: [TypeOrmModule, ...repositories, ...providers],
})
export class UserModule {}
