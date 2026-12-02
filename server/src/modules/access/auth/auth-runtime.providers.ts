import type { Provider } from '@nestjs/common'
import type { ConfigKeyPaths, IAppConfig, ISecurityConfig } from '~/config/index'
import { ConfigService } from '@nestjs/config'

import {
  AUTH_ERROR_FACTORY,
  AUTH_GUARD_RUNTIME,
  AUTH_STRATEGY_OPTIONS,
  AuthService,
  AuthzSnapshotService,
  checkIsDemoMode,
  RBAC_CHECKER,
  RBAC_ERROR_FACTORY,
  RoleService,
  TokenService,
  UserService,
} from '@whale-admin/server-access'

import { genAuthPrincipalKey, genAuthPVKey, genAuthTokenKey, genTokenBlacklistKey } from '@whale-admin/server-common/cache/keys'
import { ErrorEnum } from '@whale-admin/server-common/constants/error-code.constant'
import { REDIS_CLIENT } from '@whale-admin/server-common/decorators/inject-redis.decorator'
import { BusinessException } from '@whale-admin/server-common/exceptions/biz.exception'
import Redis from 'ioredis'
import {

  RouterWhiteList,
} from '~/config/index'

export const authRuntimeProviders: Provider[] = [
  {
    provide: AUTH_STRATEGY_OPTIONS,
    inject: [ConfigService],
    useFactory: (configService: ConfigService<ConfigKeyPaths>) => {
      const security = configService.get<ISecurityConfig>('security', { infer: true })
      return {
        secret: security.jwtSecret,
        audience: security.audience,
      }
    },
  },
  {
    provide: AUTH_GUARD_RUNTIME,
    inject: [AuthService, TokenService, UserService, RoleService, REDIS_CLIENT, ConfigService],
    useFactory: (
      authService: AuthService,
      tokenService: TokenService,
      userService: UserService,
      roleService: RoleService,
      redis: Redis,
      configService: ConfigService<ConfigKeyPaths>,
    ) => {
      const security = configService.get<ISecurityConfig>('security', { infer: true })
      const app = configService.get<IAppConfig>('app', { infer: true })

      return {
        audience: security.audience,
        whiteList: RouterWhiteList,
        multiDeviceLogin: app.multiDeviceLogin,
        checkDemoMode: () => checkIsDemoMode(),
        isTokenBlacklisted: async (token: string | null) =>
          token ? Boolean(await redis.get(genTokenBlacklistKey(token))) : false,
        checkAccessToken: (token: string) => tokenService.checkAccessToken(token),
        hasIssuedAccessToken: (token: string) => tokenService.hasIssuedAccessToken(token),
        getPasswordVersion: (uid: number) => authService.getPasswordVersionByUid(uid),
        getTokenByUid: (uid: number) => authService.getTokenByUid(uid),
        getAuthState: async (uid: number, token: string | null) => {
          const principalKey = genAuthPrincipalKey(uid)
          const tokenKey = token ? genTokenBlacklistKey(token) : ''
          const keys = [principalKey, tokenKey]
          if (!app.multiDeviceLogin)
            keys.push(genAuthTokenKey(uid))
          const [cached, revoked, currentToken] = await redis.mget(keys)

          if (revoked)
            return null
          if (!app.multiDeviceLogin && currentToken !== token)
            return null

          if (cached) {
            try {
              return { principal: JSON.parse(cached), revoked: false }
            }
            catch {
              await redis.del(principalKey)
            }
          }

          const user = await userService.findUserById(uid)
          if (!user)
            return null

          const roles = await roleService.getRoleValuesByUser(uid)
          const passwordVersion = (await redis.get(genAuthPVKey(uid))) ?? '1'
          const principal = {
            uid,
            roles,
            status: user.status === 1 ? 'active' : 'disabled',
            passwordVersion,
            tokenVersion: 0,
            policyVersion: 0,
          }

          await redis.set(principalKey, JSON.stringify(principal), 'EX', 300)
          return { principal, revoked: false }
        },
      }
    },
  },
  {
    provide: AUTH_ERROR_FACTORY,
    useValue: {
      invalidLogin: () => new BusinessException(ErrorEnum.INVALID_LOGIN),
      loggedInElsewhere: () => new BusinessException(ErrorEnum.ACCOUNT_LOGGED_IN_ELSEWHERE),
      userNotFound: () => new BusinessException(ErrorEnum.USER_NOT_FOUND),
      invalidUsernamePassword: () => new BusinessException(ErrorEnum.INVALID_USERNAME_PASSWORD),
      invalidVerificationCode: () => new BusinessException(ErrorEnum.INVALID_VERIFICATION_CODE),
    },
  },
  {
    provide: RBAC_CHECKER,
    inject: [AuthzSnapshotService],
    useFactory: (snapshot: AuthzSnapshotService) => ({
      getPermissions: (roles: string[], audience?: string) => snapshot.getPermissions(roles, audience),
    }),
  },
  {
    provide: RBAC_ERROR_FACTORY,
    useValue: {
      unauthorized: () => new BusinessException(ErrorEnum.INVALID_LOGIN),
      forbidden: () => new BusinessException(ErrorEnum.NO_PERMISSION),
    },
  },
]
