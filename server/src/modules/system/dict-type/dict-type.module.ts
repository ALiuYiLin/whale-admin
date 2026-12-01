import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { DictTypeEntity } from '~/modules/system/dict-type/entities/dict-type.entity'
import { DictTypeController } from './controllers/dict-type.controller'
import { DictTypeRepository } from './repositories/dict-type.repository'
import { DictTypeService } from './services/dict-type.service'

const repositories = [DictTypeRepository]
const services = [DictTypeService]

@Module({
  imports: [TypeOrmModule.forFeature([DictTypeEntity])],
  controllers: [DictTypeController],
  providers: [...repositories, ...services],
  exports: [TypeOrmModule, ...repositories, ...services],
})
export class DictTypeModule {}
