import type { Pagination } from '@whale-admin/server-common/pagination/pagination'

import type { DictItemDto, DictItemQueryDto } from '../dto/dict-item.dto'
import { Injectable } from '@nestjs/common'
import { DictItemEntity } from '~/modules/system/dict-item/entities/dict-item.entity'

import { DictItemRepository } from '~/modules/system/dict-item/repositories/dict-item.repository'

@Injectable()
export class DictItemService {
  constructor(private readonly dictItemRepository: DictItemRepository) {}

  async page(dto: DictItemQueryDto): Promise<Pagination<DictItemEntity>> {
    return this.dictItemRepository.page(dto)
  }

  async countConfigList(): Promise<number> {
    return this.dictItemRepository.count()
  }

  async create(dto: DictItemDto): Promise<void> {
    await this.dictItemRepository.create(dto)
  }

  async update(id: number, dto: Partial<DictItemDto>): Promise<void> {
    await this.dictItemRepository.update(id, dto)
  }

  async delete(id: number): Promise<void> {
    await this.dictItemRepository.delete(id)
  }

  async findOne(id: number): Promise<DictItemEntity> {
    return this.dictItemRepository.findOneById(id)
  }
}
