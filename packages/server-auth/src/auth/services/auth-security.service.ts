import { Inject, Injectable } from '@nestjs/common'

import { AUTH_SECURITY_OPTIONS, type AuthSecurityOptions } from '../auth.ports'

@Injectable()
export class AuthSecurityService {
  constructor(
    @Inject(AUTH_SECURITY_OPTIONS)
    private readonly options: AuthSecurityOptions,
  ) {}

  get jwtSecret(): string {
    return this.options.jwtSecret
  }

  get refreshSecret(): string {
    return this.options.refreshSecret
  }

  get jwtExpire(): number {
    return this.options.jwtExpire
  }

  get refreshExpire(): number {
    return this.options.refreshExpire
  }

  get audience(): AuthSecurityOptions['audience'] {
    return this.options.audience
  }

  get multiDeviceLogin(): boolean {
    return this.options.multiDeviceLogin
  }
}
