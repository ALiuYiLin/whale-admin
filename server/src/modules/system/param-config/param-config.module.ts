import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { ParamConfigController } from '~/modules/system/param-config/controllers/param-config.controller'
import { ParamConfigEntity } from '~/modules/system/param-config/entities/param-config.entity'
import { ParamConfigRepository } from '~/modules/system/param-config/repositories/param-config.repository'
import { ParamConfigService } from '~/modules/system/param-config/services/param-config.service'

const repositories = [ParamConfigRepository]
const services = [ParamConfigService]

@Module({
  imports: [TypeOrmModule.forFeature([ParamConfigEntity])],
  controllers: [ParamConfigController],
  providers: [...repositories, ...services],
  exports: [TypeOrmModule, ...repositories, ...services],
})
export class ParamConfigModule {}
