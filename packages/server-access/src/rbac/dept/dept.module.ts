import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { DeptController } from './controllers/dept.controller'
import { DeptEntity } from './entities/dept.entity'

import { DeptRepository } from './repositories/dept.repository'
import { DeptService } from './services/dept.service'
import { RoleModule } from '../role/role.module'
import { UserModule } from '../user/user.module'

const repositories = [DeptRepository]
const services = [DeptService]

@Module({
  imports: [TypeOrmModule.forFeature([DeptEntity]), UserModule, RoleModule],
  controllers: [DeptController],
  providers: [...repositories, ...services],
  exports: [TypeOrmModule, ...repositories, ...services],
})
export class DeptModule {}
