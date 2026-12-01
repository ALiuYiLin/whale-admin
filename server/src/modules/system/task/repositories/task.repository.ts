import type { TaskDto, TaskQueryDto, TaskUpdateDto } from '../dto/task.dto'
import type { Pagination } from '~/shared/pagination/pagination'
import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'

import { isNil } from 'lodash'
import { Like, Repository } from 'typeorm'
import { BaseRepository } from '~/core/database/repository/base.repository'
import { TaskStatus } from '~/modules/system/task/constant'
import { TaskEntity } from '~/modules/system/task/entities/task.entity'
import { paginate } from '~/shared/pagination/index'

@Injectable()
export class TaskRepository extends BaseRepository<TaskEntity> {
  constructor(
    @InjectRepository(TaskEntity)
    repository: Repository<TaskEntity>,
  ) {
    super(repository)
  }

  findActivated(): Promise<TaskEntity[]> {
    return this.repository.findBy({ status: TaskStatus.Activited })
  }

  async page({ page, pageSize, name, service, type, status }: TaskQueryDto): Promise<Pagination<TaskEntity>> {
    const queryBuilder = this.repository
      .createQueryBuilder('task')
      .where({
        ...(name ? { name: Like(`%${name}%`) } : null),
        ...(service ? { service: Like(`%${service}%`) } : null),
        ...(type ? { type } : null),
        ...(!isNil(status) ? { status } : null),
      })
      .orderBy('task.id', 'ASC')

    return paginate(queryBuilder, { page, pageSize })
  }

  async create(dto: TaskDto): Promise<TaskEntity> {
    return this.repository.save(dto)
  }

  async update(id: number, dto: TaskUpdateDto | Record<string, any>): Promise<void> {
    await this.repository.update(id, dto as any)
  }

  async delete(id: number): Promise<void> {
    await this.repository.delete(id)
  }
}
