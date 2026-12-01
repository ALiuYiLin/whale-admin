import type { ParamConfigDto, ParamConfigQueryDto } from '../dto/param-config.dto'
import type { Pagination } from '~/shared/pagination/pagination'
import { Injectable } from '@nestjs/common'

import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { BaseRepository } from '~/core/database/repository/base.repository'
import { ParamConfigEntity } from '~/modules/system/param-config/entities/param-config.entity'
import { paginate } from '~/shared/pagination/index'

@Injectable()
export class ParamConfigRepository extends BaseRepository<ParamConfigEntity> {
  constructor(
    @InjectRepository(ParamConfigEntity)
    repository: Repository<ParamConfigEntity>,
  ) {
    super(repository)
  }

  async page({ page, pageSize, name }: ParamConfigQueryDto): Promise<Pagination<ParamConfigEntity>> {
    const queryBuilder = this.repository.createQueryBuilder('config')

    if (name) {
      queryBuilder.where('config.name LIKE :name', {
        name: `%${name}%`,
      })
    }

    return paginate(queryBuilder, { page, pageSize })
  }

  count(): Promise<number> {
    return this.repository.count()
  }

  async create(dto: ParamConfigDto): Promise<void> {
    await this.repository.insert(dto)
  }

  async update(id: number, dto: Partial<ParamConfigDto>): Promise<void> {
    await this.repository.update(id, dto)
  }

  async delete(id: number): Promise<void> {
    await this.repository.delete(id)
  }

  findOneById(id: number): Promise<ParamConfigEntity | null> {
    return this.repository.findOneBy({ id })
  }

  async findValueByKey(key: string): Promise<string | null> {
    const result = await this.repository.findOne({
      where: { key },
      select: ['value'],
    })
    return result ? result.value : null
  }
}
