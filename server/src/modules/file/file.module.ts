import { Module } from '@nestjs/common'

import { RouterModule } from '@nestjs/core'

import { StorageModule } from '~/modules/file/storage/storage.module'
import { UploadModule } from '~/modules/file/upload/upload.module'

const modules = [StorageModule, UploadModule]

@Module({
  imports: [...modules, RouterModule.register([
    {
      path: 'tools',
      module: FileModule,
      children: [...modules],
    },
  ])],
  exports: [...modules],
})
export class FileModule {}
