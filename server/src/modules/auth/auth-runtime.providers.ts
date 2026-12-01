import type { Provider } from '@nestjs/common'
import type { ConfigKeyPaths, IAppConfig, ISecurityConfig } from '~/config/index'
import { ConfigService } from '@nestjs/config'

import {
  AUTH_ERROR_FACTORY,
  AUTH_GUARD_RUNTIME,
  AUTH_PRINCIPAL_READER,
  AUTH_STRATEGY_OPTIONS,
  AuthService,
  TokenService,
} from '@whale-admin/server-auth'
import { RBAC_CHECKER, RBAC_ERROR_FACTORY } from '@whale-admin/server-rbac'

import Redis from 'ioredis'
import { ErrorEnum } from '~/common/constants/error-code.constant'
import { REDIS_CLIENT } from '~/common/decorators/inject-redis.decorator'
import { BusinessException } from '~/common/exceptions/biz.exception'
import {

  RouterWhiteList,
} from '~/config/index'
import { genTokenBlacklistKey } from '~/core/cache/keys'
import { RoleService } from '~/modules/system/role/services/role.service'
import { UserService } from '~/modules/user/services/user.service'
import { checkIsDemoMode } from '~/shared/permission/permission.util'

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
    provide: AUTH_PRINCIPAL_READER,
    inject: [UserService, RoleService],
    useFactory: (userService: UserService, roleService: RoleService) => ({
      findActiveUser: async (uid: number) => {
        const user = await userService.findUserById(uid)
        return user && user.status === 1 ? { id: user.id } : null
      },
      getRoles: (uid: number) => roleService.getRoleValuesByUser(uid),
    }),
  },
  {
    provide: AUTH_GUARD_RUNTIME,
    inject: [AuthService, TokenService, REDIS_CLIENT, ConfigService],
    useFactory: (
      authService: AuthService,
      tokenService: TokenService,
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
    inject: [AuthService],
    useFactory: (authService: AuthService) => ({
      getRoles: (uid: number) => authService.getRoleValuesByUid(uid),
      getPermissions: async (uid: number) => {
        const cached = await authService.getPermissionsCache(uid)
        return cached.length ? cached : authService.getPermissions(uid)
      },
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
