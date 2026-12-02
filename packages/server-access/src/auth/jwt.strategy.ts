import { Inject, Injectable, UnauthorizedException } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'

import {
  AUTH_PRINCIPAL_READER,
  AUTH_STRATEGY_OPTIONS,
  type AuthPrincipalReader,
  type AuthStrategyOptions,
  type AuthUserInfo,
} from './types'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    @Inject(AUTH_STRATEGY_OPTIONS)
    private readonly options: AuthStrategyOptions,
    @Inject(AUTH_PRINCIPAL_READER)
    private readonly reader: AuthPrincipalReader,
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

    const user = await this.reader.findActiveUser(payload.uid)
    if (!user)
      throw new UnauthorizedException()

    const roles = await this.reader.getRoles(payload.uid, this.options.audience)

    return {
      uid: payload.uid,
      pv: payload.pv,
      exp: payload.exp,
      iat: payload.iat,
      roles,
      aud: this.options.audience,
    }
  }
}
