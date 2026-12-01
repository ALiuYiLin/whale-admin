import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { DeptEntity } from '~/modules/system/dept/entities/dept.entity'
import { UserModule } from '../../user/user.module'

import { RoleModule } from '../role/role.module'
import { DeptController } from './controllers/dept.controller'
import { DeptRepository } from './repositories/dept.repository'
import { DeptService } from './services/dept.service'

const repositories = [DeptRepository]
const services = [DeptService]

@Module({
  imports: [TypeOrmModule.forFeature([DeptEntity]), UserModule, RoleModule],
  controllers: [DeptController],
  providers: [...repositories, ...services],
  exports: [TypeOrmModule, ...repositories, ...services],
})
export class DeptModule {}
