import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { DeptController } from '~/modules/system/dept/controllers/dept.controller'
import { DeptEntity } from '~/modules/system/dept/entities/dept.entity'

import { DeptRepository } from '~/modules/system/dept/repositories/dept.repository'
import { DeptService } from '~/modules/system/dept/services/dept.service'
import { RoleModule } from '~/modules/system/role/role.module'
import { UserModule } from '~/modules/user/user.module'

const repositories = [DeptRepository]
const services = [DeptService]

@Module({
  imports: [TypeOrmModule.forFeature([DeptEntity]), UserModule, RoleModule],
  controllers: [DeptController],
  providers: [...repositories, ...services],
  exports: [TypeOrmModule, ...repositories, ...services],
})
export class DeptModule {}
