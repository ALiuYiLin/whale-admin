import { forwardRef, Module } from '@nestjs/common'

import { StorageModule } from '~/modules/file/storage/storage.module'

import { UploadController } from '~/modules/file/upload/controllers/upload.controller'
import { UploadService } from '~/modules/file/upload/services/upload.service'

const services = [UploadService]

@Module({
  imports: [forwardRef(() => StorageModule)],
  controllers: [UploadController],
  providers: [...services],
  exports: [...services],
})
export class UploadModule {}
