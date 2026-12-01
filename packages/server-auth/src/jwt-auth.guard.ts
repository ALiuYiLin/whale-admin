import {
  Inject,
  Injectable,
  UnauthorizedException,
  type ExecutionContext,
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { AuthGuard } from '@nestjs/passport'
import { ExtractJwt } from 'passport-jwt'

import { PUBLIC_KEY } from './constants'
import {
  AUTH_ERROR_FACTORY,
  AUTH_GUARD_RUNTIME,
  type AuthErrorFactory,
  type AuthGuardRuntime,
} from './types'

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private readonly jwtFromRequestFn = ExtractJwt.fromAuthHeaderAsBearerToken()

  constructor(
    private readonly reflector: Reflector,
    @Inject(AUTH_GUARD_RUNTIME)
    private readonly runtime: AuthGuardRuntime,
    @Inject(AUTH_ERROR_FACTORY)
    private readonly errors: AuthErrorFactory,
  ) {
    super()
  }

  async canActivate(context: ExecutionContext): Promise<any> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ])
    const request: any = context.switchToHttp().getRequest()

    if (this.runtime.whiteList.includes(request.routeOptions?.url ?? ''))
      return true

    if (request.method !== 'GET' && !request.url.includes('/auth/login'))
      this.runtime.checkDemoMode?.(request.method, request.url)

    const token = this.jwtFromRequestFn(request)

    if (await this.runtime.isTokenBlacklisted(token))
      throw this.errors.invalidLogin()

    request.accessToken = token

    let result: any = false
    try {
      result = await super.canActivate(context)
    }
    catch (error) {
      if (isPublic)
        return true

      if (!token)
        throw this.errors.invalidLogin()

      if (error instanceof UnauthorizedException)
        throw this.errors.invalidLogin()

      const isValid = token
        ? await this.runtime.checkAccessToken(token)
        : undefined

      if (!isValid)
        throw this.errors.invalidLogin()
    }

    if (token && !(await this.runtime.hasIssuedAccessToken(token))) {
      if (isPublic)
        return true

      throw this.errors.invalidLogin()
    }

    if (!isPublic && !request.user?.uid)
      throw this.errors.invalidLogin()

    if (request.user?.aud !== this.runtime.audience)
      throw this.errors.invalidLogin()

    const pv = await this.runtime.getPasswordVersion(request.user.uid)
    if (pv !== `${request.user.pv}`)
      throw this.errors.invalidLogin()

    if (!this.runtime.multiDeviceLogin) {
      const cacheToken = await this.runtime.getTokenByUid(request.user.uid)
      if (token !== cacheToken)
        throw this.errors.loggedInElsewhere()
    }

    return result
  }

  handleRequest(err: any, user: any): any {
    if (err || !user)
      throw err || new UnauthorizedException()

    return user
  }
}
