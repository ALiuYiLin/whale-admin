import { BullModule } from '@nestjs/bull'
import { Module } from '@nestjs/common'

import { TypeOrmModule } from '@nestjs/typeorm'

import { TaskEntity } from '~/modules/system/task/entities/task.entity'

import { LogModule } from '../log/log.module'

import { SYS_TASK_QUEUE_NAME, SYS_TASK_QUEUE_PREFIX } from './constant'
import { TaskController } from './controllers/task.controller'
import { EmailJob } from './jobs/email.job'
import { HttpRequestJob } from './jobs/http-request.job'
import { LogClearJob } from './jobs/log-clear.job'
import { TaskRepository } from './repositories/task.repository'
import { TaskService } from './services/task.service'
import { TaskConsumer } from './task.processor'

const repositories = [TaskRepository]
const providers = [TaskService, TaskConsumer, LogClearJob, HttpRequestJob, EmailJob]

@Module({
  imports: [
    TypeOrmModule.forFeature([TaskEntity]),
    BullModule.registerQueue({
      name: SYS_TASK_QUEUE_NAME,
      prefix: SYS_TASK_QUEUE_PREFIX,
      settings: {
        // 默认 30s 锁会把稍慢的任务判成 stalled。重复任务的下一次在进入 active 时才入队，
        // stalled 次数用尽后这条链会断。
        lockDuration: 120_000,
        stalledInterval: 120_000,
        maxStalledCount: 3,
      },
    }),
    LogModule,
  ],
  controllers: [TaskController],
  providers: [...repositories, ...providers],
  exports: [TypeOrmModule, ...repositories, ...providers],
})
export class TaskModule {}
