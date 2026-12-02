import type { Provider } from '@nestjs/common'
import type { ConfigKeyPaths, IAppConfig, ISecurityConfig } from '~/config/index'
import { ConfigService } from '@nestjs/config'

import {
  AccessTokenRepository,
  AUTH_ACCOUNT_PORT,
  AUTH_CACHE_PORT,
  AUTH_CAPTCHA_LOG_PORT,
  AUTH_LOGIN_LOG_PORT,
  AUTH_MAIL_PORT,
  AUTH_MENU_PORT,
  AUTH_ROLE_PORT,
  AUTH_SECURITY_OPTIONS,
  AUTH_TOKEN_STORE_PORT,
  AUTH_USER_PORT,
  RefreshTokenRepository,
} from '@whale-admin/server-access'

import Redis from 'ioredis'
import { REDIS_CLIENT } from '~/common/decorators/inject-redis.decorator'
import { MailerService } from '~/core/mailer/mailer.service'
import { CaptchaLogService } from '~/modules/system/log/services/captcha-log.service'
import { LoginLogService } from '~/modules/system/log/services/login-log.service'
import { MenuService } from '~/modules/system/menu/services/menu.service'
import { RoleService } from '~/modules/system/role/services/role.service'
import { UserService } from '~/modules/user/services/user.service'

export const authPortProviders: Provider[] = [
  {
    provide: AUTH_ACCOUNT_PORT,
    inject: [UserService],
    useFactory: (userService: UserService) => ({
      register: (dto: any) => userService.register(dto),
      getAccountInfo: (uid: number) => userService.getAccountInfo(uid),
      updateAccountInfo: (uid: number, dto: any) => userService.updateAccountInfo(uid, dto),
      updatePassword: (uid: number, dto: any) => userService.updatePassword(uid, dto),
    }),
  },
  {
    provide: AUTH_MAIL_PORT,
    inject: [MailerService],
    useFactory: (mailerService: MailerService) => ({
      checkLimit: (to: string, ip: string) => mailerService.checkLimit(to, ip),
      sendVerificationCode: (to: string) => mailerService.sendVerificationCode(to),
      log: (to: string, code: string, ip: string) => mailerService.log(to, code, ip),
    }),
  },
  {
    provide: AUTH_USER_PORT,
    inject: [UserService],
    useFactory: (userService: UserService) => ({
      findByUsername: (username: string) => userService.findUserByUserName(username),
      findById: (uid: number) => userService.findUserById(uid),
      forceUpdatePassword: (uid: number, password: string) => userService.forceUpdatePassword(uid, password),
      forbidden: (uid: number, accessToken?: string) => userService.forbidden(uid, accessToken),
    }),
  },
  {
    provide: AUTH_ROLE_PORT,
    inject: [RoleService],
    useFactory: (roleService: RoleService) => ({
      getRoleIdsByUser: (uid: number) => roleService.getRoleIdsByUser(uid),
      getRoleValues: (ids: number[]) => roleService.getRoleValues(ids),
    }),
  },
  {
    provide: AUTH_MENU_PORT,
    inject: [MenuService],
    useFactory: (menuService: MenuService) => ({
      getMenus: (uid: number) => menuService.getMenus(uid),
      getPermissions: (uid: number, audience?: string) => menuService.getPermissions(uid, audience),
    }),
  },
  {
    provide: AUTH_LOGIN_LOG_PORT,
    inject: [LoginLogService],
    useFactory: (loginLogService: LoginLogService) => ({
      create: (uid: number, ip: string, ua: string) => loginLogService.create(uid, ip, ua),
    }),
  },
  {
    provide: AUTH_CAPTCHA_LOG_PORT,
    inject: [CaptchaLogService],
    useFactory: (captchaLogService: CaptchaLogService) => ({
      create: (account: string, code: string, provider: 'sms' | 'email', uid?: number) =>
        captchaLogService.create(account, code, provider, uid),
    }),
  },
  {
    provide: AUTH_CACHE_PORT,
    inject: [REDIS_CLIENT],
    useFactory: (redis: Redis) => ({
      get: (key: string) => redis.get(key),
      set: (key: string, value: string, ttl?: number) =>
        ttl ? redis.set(key, value, 'EX', ttl) : redis.set(key, value),
      del: (key: string) => redis.del(key),
    }),
  },
  {
    provide: AUTH_SECURITY_OPTIONS,
    inject: [ConfigService],
    useFactory: (configService: ConfigService<ConfigKeyPaths>) => {
      const security = configService.get<ISecurityConfig>('security', { infer: true })
      const app = configService.get<IAppConfig>('app', { infer: true })

      return {
        refreshSecret: security.refreshSecret,
        jwtExpire: security.jwtExprire,
        refreshExpire: security.refreshExpire,
        audience: security.audience,
        multiDeviceLogin: app.multiDeviceLogin,
      }
    },
  },
  {
    provide: AUTH_TOKEN_STORE_PORT,
    inject: [AccessTokenRepository, RefreshTokenRepository],
    useFactory: (accessTokenRepository: AccessTokenRepository, refreshTokenRepository: RefreshTokenRepository) => ({
      async createAccessToken(value: string, uid: number, expiredAt: Date) {
        const token = await accessTokenRepository.create(value, uid, expiredAt)
        return {
          id: token.id,
          value: token.value,
          expiredAt: token.expired_at,
          userId: uid,
        }
      },
      async createRefreshToken(value: string, expiredAt: Date, accessTokenId: string) {
        const accessToken = await accessTokenRepository.findByTokenId(accessTokenId)
        if (!accessToken)
          throw new Error('Access token not found')

        const token = await refreshTokenRepository.create(value, expiredAt, accessToken)
        return { value: token.value, expiredAt: token.expired_at }
      },
      async findAccessToken(value: string, withRefresh = false) {
        const token = withRefresh
          ? await accessTokenRepository.findByValueWithRelations(value)
          : await accessTokenRepository.findByValue(value)

        if (!token)
          return null

        return {
          id: token.id,
          value: token.value,
          expiredAt: token.expired_at,
          userId: token.userId,
          refreshToken: token.refreshToken
            ? { value: token.refreshToken.value, expiredAt: token.refreshToken.expired_at }
            : null,
        }
      },
      existsAccessToken: (value: string) => accessTokenRepository.existsByValue(value),
      async removeAccessToken(value: string) {
        const token = await accessTokenRepository.findByValue(value)
        if (token)
          await accessTokenRepository.remove(token)
      },
      async findRefreshToken(value: string) {
        const token = await refreshTokenRepository.findByValueWithAccess(value)
        if (!token?.accessToken)
          return null

        return {
          accessToken: {
            id: token.accessToken.id,
            value: token.accessToken.value,
            expiredAt: token.accessToken.expired_at,
            userId: token.accessToken.userId,
          },
        }
      },
      async removeRefreshToken(value: string) {
        const token = await refreshTokenRepository.findByValueWithAccess(value)
        if (!token)
          return

        if (token.accessToken)
          await accessTokenRepository.remove(token.accessToken)
        await refreshTokenRepository.remove(token)
      },
    }),
  },
]
