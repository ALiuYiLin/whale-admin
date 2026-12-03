import { Inject, Injectable } from '@nestjs/common'
import Redis from 'ioredis'

import { InjectRedis } from '@whale-admin/server-common/decorators/inject-redis.decorator'
import { genAuthPrincipalKey, genAuthPVKey, genAuthTokenKey, genTokenBlacklistKey } from '@whale-admin/server-common/cache/keys'
import { checkIsDemoMode, RoleService } from '@whale-admin/server-rbac'
import { UserService } from '@whale-admin/server-user'

import { AUTH_ROUTE_WHITELIST } from '../auth.ports'
import { AuthSecurityService } from './auth-security.service'
import { TokenService } from './token.service'
import type { AuthPrincipal } from '../types'

@Injectable()
export class AuthRuntimeService {
  readonly whiteList: string[]

  constructor(
    @Inject(AUTH_ROUTE_WHITELIST)
    whiteList: string[],
    private readonly security: AuthSecurityService,
    private readonly tokenService: TokenService,
    private readonly userService: UserService,
    private readonly roleService: RoleService,
    @InjectRedis()
    private readonly redis: Redis,
  ) {
    this.whiteList = whiteList
  }

  checkDemoMode(): void {
    checkIsDemoMode()
  }

  checkAccessToken(token: string): Promise<boolean> {
    return this.tokenService.checkAccessToken(token)
  }

  async getAuthState(uid: number, token: string | null): Promise<{
    principal: AuthPrincipal
    revoked: boolean
  } | null> {
    const principalKey = genAuthPrincipalKey(uid)
    const tokenKey = token ? genTokenBlacklistKey(token) : ''
    const keys = [principalKey, tokenKey]
    if (!this.security.multiDeviceLogin)
      keys.push(genAuthTokenKey(uid))
    const [cached, revoked, currentToken] = await this.redis.mget(keys)

    if (revoked)
      return null
    if (!this.security.multiDeviceLogin && currentToken !== token)
      return null

    if (cached) {
      try {
        return { principal: JSON.parse(cached), revoked: false }
      }
      catch {
        await this.redis.del(principalKey)
      }
    }

    const user = await this.userService.findUserById(uid)
    if (!user)
      return null

    const roles = await this.roleService.getRoleValuesByUser(uid)
    const passwordVersion = (await this.redis.get(genAuthPVKey(uid))) ?? '1'
    const principal: AuthPrincipal = {
      uid,
      roles,
      status: user.status === 1 ? 'active' : 'disabled',
      passwordVersion,
      tokenVersion: 0,
      policyVersion: 0,
    }

    await this.redis.set(principalKey, JSON.stringify(principal), 'EX', 300)
    return { principal, revoked: false }
  }
}
