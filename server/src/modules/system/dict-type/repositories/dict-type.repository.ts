import type { Pagination } from '@whale-admin/server-common/pagination/pagination'
import type { DictTypeDto, DictTypeQueryDto } from '../dto/dict-type.dto'
import { Injectable } from '@nestjs/common'

import { InjectRepository } from '@nestjs/typeorm'
import { paginate } from '@whale-admin/server-common/pagination/index'
import { Like, Repository } from 'typeorm'
import { BaseRepository } from '~/core/database/repository/base.repository'
import { DictTypeEntity } from '~/modules/system/dict-type/entities/dict-type.entity'

@Injectable()
export class DictTypeRepository extends BaseRepository<DictTypeEntity> {
  constructor(
    @InjectRepository(DictTypeEntity)
    repository: Repository<DictTypeEntity>,
  ) {
    super(repository)
  }

  async page({ page, pageSize, name, code }: DictTypeQueryDto): Promise<Pagination<DictTypeEntity>> {
    const queryBuilder = this.repository.createQueryBuilder('dict_type').where({
      ...(name && { name: Like(`%${name}%`) }),
      ...(code && { code: Like(`%${code}%`) }),
    })

    return paginate(queryBuilder, { page, pageSize })
  }

  getAll(): Promise<DictTypeEntity[]> {
    return this.repository.find()
  }

  count(): Promise<number> {
    return this.repository.count()
  }

  async create(dto: DictTypeDto): Promise<void> {
    await this.repository.insert(dto)
  }

  async update(id: number, dto: Partial<DictTypeDto>): Promise<void> {
    await this.repository.update(id, dto)
  }

  async delete(id: number): Promise<void> {
    await this.repository.delete(id)
  }

  findOneById(id: number): Promise<DictTypeEntity | null> {
    return this.repository.findOneBy({ id })
  }
}
