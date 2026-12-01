import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { DictTypeController } from '~/modules/system/dict-type/controllers/dict-type.controller'
import { DictTypeEntity } from '~/modules/system/dict-type/entities/dict-type.entity'
import { DictTypeRepository } from '~/modules/system/dict-type/repositories/dict-type.repository'
import { DictTypeService } from '~/modules/system/dict-type/services/dict-type.service'

const repositories = [DictTypeRepository]
const services = [DictTypeService]

@Module({
  imports: [TypeOrmModule.forFeature([DictTypeEntity])],
  controllers: [DictTypeController],
  providers: [...repositories, ...services],
  exports: [TypeOrmModule, ...repositories, ...services],
})
export class DictTypeModule {}
