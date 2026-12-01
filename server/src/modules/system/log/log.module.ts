import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { LogController } from '~/modules/system/log/controllers/log.controller'

import { CaptchaLogEntity } from '~/modules/system/log/entities/captcha-log.entity'
import { LoginLogEntity } from '~/modules/system/log/entities/login-log.entity'
import { TaskLogEntity } from '~/modules/system/log/entities/task-log.entity'
import { CaptchaLogRepository } from '~/modules/system/log/repositories/captcha-log.repository'
import { LoginLogRepository } from '~/modules/system/log/repositories/login-log.repository'
import { TaskLogRepository } from '~/modules/system/log/repositories/task-log.repository'
import { CaptchaLogService } from '~/modules/system/log/services/captcha-log.service'
import { LoginLogService } from '~/modules/system/log/services/login-log.service'
import { TaskLogService } from '~/modules/system/log/services/task-log.service'
import { UserModule } from '~/modules/user/user.module'

const repositories = [LoginLogRepository, CaptchaLogRepository, TaskLogRepository]
const providers = [LoginLogService, TaskLogService, CaptchaLogService]

@Module({
  imports: [
    TypeOrmModule.forFeature([LoginLogEntity, CaptchaLogEntity, TaskLogEntity]),
    UserModule,
  ],
  controllers: [LogController],
  providers: [...repositories, ...providers],
  exports: [TypeOrmModule, ...repositories, ...providers],
})
export class LogModule {}
