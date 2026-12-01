import type { ParamConfigDto, ParamConfigQueryDto } from '../dto/param-config.dto'

import type { Pagination } from '~/shared/pagination/pagination'
import { Injectable } from '@nestjs/common'
import { ParamConfigEntity } from '~/modules/system/param-config/entities/param-config.entity'

import { ParamConfigRepository } from '~/modules/system/param-config/repositories/param-config.repository'

@Injectable()
export class ParamConfigService {
  constructor(private readonly paramConfigRepository: ParamConfigRepository) {}

  async page(dto: ParamConfigQueryDto): Promise<Pagination<ParamConfigEntity>> {
    return this.paramConfigRepository.page(dto)
  }

  async countConfigList(): Promise<number> {
    return this.paramConfigRepository.count()
  }

  async create(dto: ParamConfigDto): Promise<void> {
    await this.paramConfigRepository.create(dto)
  }

  async update(id: number, dto: Partial<ParamConfigDto>): Promise<void> {
    await this.paramConfigRepository.update(id, dto)
  }

  async delete(id: number): Promise<void> {
    await this.paramConfigRepository.delete(id)
  }

  async findOne(id: number): Promise<ParamConfigEntity> {
    return this.paramConfigRepository.findOneById(id)
  }

  async findValueByKey(key: string): Promise<string | null> {
    return this.paramConfigRepository.findValueByKey(key)
  }
}
