import {
  Inject,
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'

import {
  ALLOW_ANON_KEY,
  PERMISSION_KEY,
  PUBLIC_KEY,
  Roles,
} from '@whale-admin/server-contracts'

import { hasPermission, hasPermissions } from './permission-matcher'
import {
  RBAC_CHECKER,
  RBAC_ERROR_FACTORY,
  type RbacChecker,
  type RbacErrorFactory,
} from './types'

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(RBAC_CHECKER)
    private readonly checker: RbacChecker,
    @Inject(RBAC_ERROR_FACTORY)
    private readonly errors: RbacErrorFactory,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ])

    if (isPublic)
      return true

    const request: any = context.switchToHttp().getRequest()
    const user = request.user

    if (!user)
      throw this.errors.unauthorized()

    const roles = (user.roles ?? []) as string[]

    const allowAnon = this.reflector.get<boolean>(
      ALLOW_ANON_KEY,
      context.getHandler(),
    )
    if (allowAnon)
      return true

    const payloadPermission = this.reflector.getAllAndOverride<string | string[]>(
      PERMISSION_KEY,
      [context.getHandler(), context.getClass()],
    )

    if (!payloadPermission)
      return true

    if (roles.includes(Roles.ADMIN))
      return true

    const permissions = await this.checker.getPermissions(roles, user.aud)
    const canNext = Array.isArray(payloadPermission)
      ? hasPermissions(permissions, payloadPermission)
      : hasPermission(permissions, payloadPermission)

    if (!canNext)
      throw this.errors.forbidden()

    return true
  }
}
