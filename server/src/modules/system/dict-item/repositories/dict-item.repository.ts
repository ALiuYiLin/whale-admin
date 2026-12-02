import type { Pagination } from '@whale-admin/server-common/pagination/pagination'
import type { DictItemDto, DictItemQueryDto } from '../dto/dict-item.dto'
import { Injectable } from '@nestjs/common'

import { InjectRepository } from '@nestjs/typeorm'
import { paginate } from '@whale-admin/server-common/pagination/index'
import { Like, Repository } from 'typeorm'
import { BaseRepository } from '~/core/database/repository/base.repository'
import { DictItemEntity } from '~/modules/system/dict-item/entities/dict-item.entity'

@Injectable()
export class DictItemRepository extends BaseRepository<DictItemEntity> {
  constructor(
    @InjectRepository(DictItemEntity)
    repository: Repository<DictItemEntity>,
  ) {
    super(repository)
  }

  async page({ page, pageSize, label, value, typeId }: DictItemQueryDto): Promise<Pagination<DictItemEntity>> {
    const queryBuilder = this.repository
      .createQueryBuilder('dict_item')
      .orderBy({ orderNo: 'ASC' })
      .where({
        ...(label && { label: Like(`%${label}%`) }),
        ...(value && { value: Like(`%${value}%`) }),
        type: {
          id: typeId,
        },
      })

    return paginate(queryBuilder, { page, pageSize })
  }

  count(): Promise<number> {
    return this.repository.count()
  }

  async create(dto: DictItemDto): Promise<void> {
    const { typeId, ...rest } = dto
    await this.repository.insert({
      ...rest,
      type: {
        id: typeId,
      },
    })
  }

  async update(id: number, dto: Partial<DictItemDto>): Promise<void> {
    const { typeId, ...rest } = dto
    await this.repository.update(id, {
      ...rest,
      type: {
        id: typeId,
      },
    })
  }

  async delete(id: number): Promise<void> {
    await this.repository.delete(id)
  }

  findOneById(id: number): Promise<DictItemEntity | null> {
    return this.repository.findOneBy({ id })
  }
}
