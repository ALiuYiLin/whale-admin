import { BadRequestException, Injectable } from '@nestjs/common'

import { LoggerService } from '~/core/logger/logger.service'
import { MailerService } from '~/core/mailer/mailer.service'

import { Mission } from '~/modules/system/task/mission.decorator'

/**
 * Api接口请求类型任务
 */
@Injectable()
@Mission()
export class EmailJob {
  constructor(
    private readonly emailService: MailerService,
    private readonly logger: LoggerService,
  ) {}

  async send(config: any): Promise<void> {
    if (config) {
      const { to, subject, content } = config
      const result = await this.emailService.send(to, subject, content)
      this.logger.log(result, EmailJob.name)
    }
    else {
      throw new BadRequestException('Email send job param is empty')
    }
  }
}
