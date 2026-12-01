import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { StorageController } from '~/modules/file/storage/controllers/storage.controller'

import { Storage } from '~/modules/file/storage/entities/storage.entity'
import { StorageRepository } from '~/modules/file/storage/repositories/storage.repository'
import { StorageService } from '~/modules/file/storage/services/storage.service'
import { UserEntity } from '~/modules/user/entities/user.entity'

const repositories = [StorageRepository]
const services = [StorageService]

@Module({
  imports: [TypeOrmModule.forFeature([Storage, UserEntity])],
  controllers: [StorageController],
  providers: [...repositories, ...services],
  exports: [TypeOrmModule, ...repositories, ...services],
})
export class StorageModule {}
