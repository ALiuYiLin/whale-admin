import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { Storage } from '~/modules/file/storage/entities/storage.entity'

import { UserEntity } from '~/modules/user/entities/user.entity'
import { StorageController } from './controllers/storage.controller'
import { StorageRepository } from './repositories/storage.repository'
import { StorageService } from './services/storage.service'

const repositories = [StorageRepository]
const services = [StorageService]

@Module({
  imports: [TypeOrmModule.forFeature([Storage, UserEntity])],
  controllers: [StorageController],
  providers: [...repositories, ...services],
  exports: [TypeOrmModule, ...repositories, ...services],
})
export class StorageModule {}
