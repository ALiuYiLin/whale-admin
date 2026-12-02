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

      const isValid = token ? await this.runtime.checkAccessToken(token) : undefined
      if (!isValid)
        throw this.errors.invalidLogin()
      return false
    }

    if (!token) {
      if (isPublic)
        return true
      throw this.errors.invalidLogin()
    }

    const user = request.user
    if (!user?.uid) {
      if (isPublic)
        return true
      throw this.errors.invalidLogin()
    }

    const state = await this.runtime.getAuthState(user.uid, token)
    if (!state || state.revoked || state.principal.status !== 'active') {
      if (isPublic)
        return true
      throw this.errors.invalidLogin()
    }

    if (`${user.pv}` !== state.principal.passwordVersion) {
      if (isPublic)
        return true
      throw this.errors.invalidLogin()
    }

    request.user = {
      ...user,
      roles: state.principal.roles,
      pv: Number(state.principal.passwordVersion),
    }

    return result
  }

  handleRequest(err: any, user: any): any {
    if (err || !user)
      throw err || new UnauthorizedException()

    return user
  }
}
