import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { CaptchaLogEntity } from '~/modules/system/log/entities/captcha-log.entity'

import { LoginLogEntity } from '~/modules/system/log/entities/login-log.entity'
import { TaskLogEntity } from '~/modules/system/log/entities/task-log.entity'
import { UserModule } from '../../user/user.module'
import { LogController } from './controllers/log.controller'
import { CaptchaLogRepository } from './repositories/captcha-log.repository'
import { LoginLogRepository } from './repositories/login-log.repository'
import { TaskLogRepository } from './repositories/task-log.repository'
import { CaptchaLogService } from './services/captcha-log.service'
import { LoginLogService } from './services/login-log.service'
import { TaskLogService } from './services/task-log.service'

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
