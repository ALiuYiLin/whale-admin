import type { StorageCreateDto, StoragePageDto } from '../dto/storage.dto'

import type { Storage } from '~/modules/file/storage/entities/storage.entity'
import type { StorageInfo } from '~/modules/file/storage/storage.modal'
import type { Pagination } from '~/shared/pagination/pagination'
import { Injectable } from '@nestjs/common'

import { StorageRepository } from '~/modules/file/storage/repositories/storage.repository'
import { deleteFile } from '~/modules/file/utils/file.util'

function formatResult(result: Storage[]): StorageInfo[] {
  return result.map((e: any) => ({
    id: e.storage_id,
    name: e.storage_name,
    extName: e.storage_ext_name,
    path: e.storage_path,
    type: e.storage_type,
    size: e.storage_size,
    createdAt: e.storage_created_at,
    username: e.user_username,
  }))
}

@Injectable()
export class StorageService {
  constructor(private readonly storageRepository: StorageRepository) {}

  async create(dto: StorageCreateDto, userId: number): Promise<void> {
    await this.storageRepository.create(dto, userId)
  }

  async delete(fileIds: number[]): Promise<void> {
    const items = await this.storageRepository.findByIds(fileIds)
    await this.storageRepository.delete(fileIds)
    items.forEach(item => deleteFile(item.path))
  }

  async list(dto: StoragePageDto): Promise<Pagination<StorageInfo>> {
    const { items, ...rest } = await this.storageRepository.list(dto)
    return {
      items: formatResult(items),
      ...rest,
    }
  }

  async count(): Promise<number> {
    return this.storageRepository.count()
  }
}
