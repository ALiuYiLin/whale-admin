import { Inject, Injectable } from '@nestjs/common'
import Redis from 'ioredis'

import { InjectRedis } from '@whale-admin/server-common/decorators/inject-redis.decorator'

import { CaptchaLogService } from '@whale-admin/server-log'

import {
  captchaImgKey,
} from '../auth.ports'
import { AUTH_ERROR_FACTORY, type AuthErrorFactory } from '../types'

@Injectable()
export class CaptchaService {
  constructor(
    @InjectRedis()
    private readonly cache: Redis,
    private readonly captchaLogService: CaptchaLogService,
    @Inject(AUTH_ERROR_FACTORY)
    private readonly errors: AuthErrorFactory,
  ) {}

  async checkImgCaptcha(id: string, code: string): Promise<void> {
    const result = await this.cache.get(captchaImgKey(id))
    if (!result || code.toLowerCase() !== result.toLowerCase())
      throw this.errors.invalidVerificationCode()

    await this.cache.del(captchaImgKey(id))
  }

  async log(
    account: string,
    code: string,
    provider: 'sms' | 'email',
    uid?: number,
  ): Promise<void> {
    await this.captchaLogService.create(account, code, provider, uid)
  }
}
