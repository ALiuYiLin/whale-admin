import type { TaskLogQueryDto } from '../dto/log.dto'
import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'

import { LessThan, Repository } from 'typeorm'
import { BaseRepository } from '~/core/database/repository/base.repository'
import { TaskLogEntity } from '~/modules/system/log/entities/task-log.entity'
import { paginate } from '~/shared/pagination/index'

@Injectable()
export class TaskLogRepository extends BaseRepository<TaskLogEntity> {
  constructor(
    @InjectRepository(TaskLogEntity)
    repository: Repository<TaskLogEntity>,
  ) {
    super(repository)
  }

  async create(tid: number, status: number, time?: number, err?: string): Promise<number> {
    const result = await this.repository.save({
      status,
      detail: err,
      time,
      task: { id: tid },
    })
    return result.id
  }

  async page({ page, pageSize }: TaskLogQueryDto) {
    const queryBuilder = this.repository
      .createQueryBuilder('task_log')
      .leftJoinAndSelect('task_log.task', 'task')
      .orderBy('task_log.id', 'DESC')

    return paginate<TaskLogEntity>(queryBuilder, { page, pageSize })
  }

  async clearLog(): Promise<void> {
    await this.repository.clear()
  }

  async clearLogBeforeTime(time: Date): Promise<void> {
    await this.repository.delete({ createdAt: LessThan(time) })
  }
}
