import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { Storage } from '~/entities/storage.entity'

import { UserEntity } from '~/entities/user.entity'
import { StorageController } from './controllers/storage.controller'
import { StorageService } from './services/storage.service'

const services = [StorageService]

@Module({
  imports: [TypeOrmModule.forFeature([Storage, UserEntity])],
  controllers: [StorageController],
  providers: [...services],
  exports: [TypeOrmModule, ...services],
})
export class StorageModule {}
