import { Inject, Injectable, UnauthorizedException } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'

import {
  AUTH_STRATEGY_OPTIONS,
  type AuthStrategyOptions,
  type AuthUserInfo,
} from './types'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    @Inject(AUTH_STRATEGY_OPTIONS)
    private readonly options: AuthStrategyOptions,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: options.secret,
    })
  }

  async validate(payload: AuthUserInfo): Promise<AuthUserInfo> {
    if (!payload?.uid || payload.aud !== this.options.audience)
      throw new UnauthorizedException()

    return payload
  }
}
