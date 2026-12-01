import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { DictItemController } from '~/modules/system/dict-item/controllers/dict-item.controller'
import { DictItemEntity } from '~/modules/system/dict-item/entities/dict-item.entity'
import { DictItemRepository } from '~/modules/system/dict-item/repositories/dict-item.repository'
import { DictItemService } from '~/modules/system/dict-item/services/dict-item.service'

const repositories = [DictItemRepository]
const services = [DictItemService]

@Module({
  imports: [TypeOrmModule.forFeature([DictItemEntity])],
  controllers: [DictItemController],
  providers: [...repositories, ...services],
  exports: [TypeOrmModule, ...repositories, ...services],
})
export class DictItemModule {}
