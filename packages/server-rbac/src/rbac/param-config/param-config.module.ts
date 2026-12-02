import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { ParamConfigController } from './controllers/param-config.controller'
import { ParamConfigEntity } from './entities/param-config.entity'
import { ParamConfigRepository } from './repositories/param-config.repository'
import { ParamConfigService } from './services/param-config.service'

const repositories = [ParamConfigRepository]
const services = [ParamConfigService]

@Module({
  imports: [TypeOrmModule.forFeature([ParamConfigEntity])],
  controllers: [ParamConfigController],
  providers: [...repositories, ...services],
  exports: [TypeOrmModule, ...repositories, ...services],
})
export class ParamConfigModule {}
