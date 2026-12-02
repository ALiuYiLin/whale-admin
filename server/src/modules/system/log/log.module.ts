import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { UserModule } from '@whale-admin/server-access'
import { CaptchaLogEntity } from '~/modules/system/log/entities/captcha-log.entity'
import { LoginLogEntity } from '~/modules/system/log/entities/login-log.entity'
import { LogController } from './controllers/log.controller'
import { CaptchaLogRepository } from './repositories/captcha-log.repository'
import { LoginLogRepository } from './repositories/login-log.repository'
import { CaptchaLogService } from './services/captcha-log.service'
import { LoginLogService } from './services/login-log.service'

const repositories = [LoginLogRepository, CaptchaLogRepository]
const providers = [LoginLogService, CaptchaLogService]

@Module({
  imports: [
    TypeOrmModule.forFeature([LoginLogEntity, CaptchaLogEntity]),
    UserModule,
  ],
  controllers: [LogController],
  providers: [...repositories, ...providers],
  exports: [TypeOrmModule, ...repositories, ...providers],
})
export class LogModule {}
