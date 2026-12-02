import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { DeptController } from './controllers/dept.controller'
import { DeptEntity } from './entities/dept.entity'
import { DeptRepository } from './repositories/dept.repository'
import { DeptService } from './services/dept.service'
import { UserModule } from '../user/user.module'

const repositories = [DeptRepository]
const services = [DeptService]

@Module({
  imports: [TypeOrmModule.forFeature([DeptEntity]), UserModule],
  controllers: [DeptController],
  providers: [...repositories, ...services],
  exports: [TypeOrmModule, ...repositories, ...services],
})
export class DeptModule {}
