import { Inject, Injectable } from '@nestjs/common'

import {
  AUTH_CACHE_PORT,
  AUTH_CAPTCHA_LOG_PORT,
  captchaImgKey,
  type AuthCachePort,
  type AuthCaptchaLogPort,
} from './auth.ports'
import { AUTH_ERROR_FACTORY, type AuthErrorFactory } from './types'

@Injectable()
export class CaptchaService {
  constructor(
    @Inject(AUTH_CACHE_PORT)
    private readonly cache: AuthCachePort,
    @Inject(AUTH_CAPTCHA_LOG_PORT)
    private readonly captchaLogPort: AuthCaptchaLogPort,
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
    await this.captchaLogPort.create(account, code, provider, uid)
  }
}
