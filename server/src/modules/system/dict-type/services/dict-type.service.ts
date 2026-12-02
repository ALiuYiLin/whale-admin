import type { Pagination } from '@whale-admin/server-common/pagination/pagination'

import type { DictTypeDto, DictTypeQueryDto } from '../dto/dict-type.dto'
import { Injectable } from '@nestjs/common'
import { DictTypeEntity } from '~/modules/system/dict-type/entities/dict-type.entity'

import { DictTypeRepository } from '~/modules/system/dict-type/repositories/dict-type.repository'

@Injectable()
export class DictTypeService {
  constructor(private readonly dictTypeRepository: DictTypeRepository) {}

  async page(dto: DictTypeQueryDto): Promise<Pagination<DictTypeEntity>> {
    return this.dictTypeRepository.page(dto)
  }

  /** 一次性获取所有的字典类型 */
  async getAll(): Promise<DictTypeEntity[]> {
    return this.dictTypeRepository.getAll()
  }

  async countConfigList(): Promise<number> {
    return this.dictTypeRepository.count()
  }

  async create(dto: DictTypeDto): Promise<void> {
    await this.dictTypeRepository.create(dto)
  }

  async update(id: number, dto: Partial<DictTypeDto>): Promise<void> {
    await this.dictTypeRepository.update(id, dto)
  }

  async delete(id: number): Promise<void> {
    await this.dictTypeRepository.delete(id)
  }

  async findOne(id: number): Promise<DictTypeEntity> {
    return this.dictTypeRepository.findOneById(id)
  }
}
