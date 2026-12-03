import { Injectable, UnauthorizedException } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'

import { AuthSecurityService } from './services/auth-security.service'
import type { AuthUserInfo } from './types'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly security: AuthSecurityService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: security.jwtSecret,
    })
  }

  async validate(payload: AuthUserInfo): Promise<AuthUserInfo> {
    if (!payload?.uid || payload.aud !== this.security.audience)
      throw new UnauthorizedException()

    return payload
  }
}
