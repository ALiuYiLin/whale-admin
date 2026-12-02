import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { DictItemController } from './controllers/dict-item.controller'
import { DictItemEntity } from './entities/dict-item.entity'
import { DictItemRepository } from './repositories/dict-item.repository'
import { DictItemService } from './services/dict-item.service'

const repositories = [DictItemRepository]
const services = [DictItemService]

@Module({
  imports: [TypeOrmModule.forFeature([DictItemEntity])],
  controllers: [DictItemController],
  providers: [...repositories, ...services],
  exports: [TypeOrmModule, ...repositories, ...services],
})
export class DictItemModule {}
