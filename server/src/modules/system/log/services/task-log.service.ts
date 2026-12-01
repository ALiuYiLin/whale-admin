import type { TaskLogQueryDto } from '../dto/log.dto'

import { Injectable } from '@nestjs/common'

import { TaskLogRepository } from '~/modules/system/log/repositories/task-log.repository'

@Injectable()
export class TaskLogService {
  constructor(private readonly taskLogRepository: TaskLogRepository) {}

  async create(tid: number, status: number, time?: number, err?: string): Promise<number> {
    return this.taskLogRepository.create(tid, status, time, err)
  }

  async list(dto: TaskLogQueryDto) {
    return this.taskLogRepository.page(dto)
  }

  async clearLog(): Promise<void> {
    await this.taskLogRepository.clearLog()
  }

  async clearLogBeforeTime(time: Date): Promise<void> {
    await this.taskLogRepository.clearLogBeforeTime(time)
  }
}
