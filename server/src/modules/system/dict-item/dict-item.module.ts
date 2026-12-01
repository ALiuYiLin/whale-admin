import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { DictItemEntity } from '~/entities/dict-item.entity'
import { DictItemController } from './controllers/dict-item.controller'
import { DictItemService } from './services/dict-item.service'

const services = [DictItemService]

@Module({
  imports: [TypeOrmModule.forFeature([DictItemEntity])],
  controllers: [DictItemController],
  providers: [...services],
  exports: [TypeOrmModule, ...services],
})
export class DictItemModule {}
