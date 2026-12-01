import type { CaptchaLogQueryDto } from '../dto/log.dto'

import { Injectable } from '@nestjs/common'

import { CaptchaLogRepository } from '~/modules/system/log/repositories/captcha-log.repository'

@Injectable()
export class CaptchaLogService {
  constructor(private readonly captchaLogRepository: CaptchaLogRepository) {}

  async create(account: string, code: string, provider: 'sms' | 'email', uid?: number): Promise<void> {
    await this.captchaLogRepository.create(account, code, provider, uid)
  }

  async paginate(dto: CaptchaLogQueryDto) {
    return this.captchaLogRepository.page(dto)
  }

  async clearLog(): Promise<void> {
    await this.captchaLogRepository.clearLog()
  }

  async clearLogBeforeTime(time: Date): Promise<void> {
    await this.captchaLogRepository.clearLogBeforeTime(time)
  }
}
