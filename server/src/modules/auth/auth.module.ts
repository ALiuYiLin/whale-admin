import { Module } from '@nestjs/common'

import { ConfigModule, ConfigService } from '@nestjs/config'
import { JwtModule } from '@nestjs/jwt'
import { PassportModule } from '@nestjs/passport'
import { TypeOrmModule } from '@nestjs/typeorm'

import {
  AUTH_ERROR_FACTORY,
  AUTH_GUARD_RUNTIME,
  AUTH_PRINCIPAL_READER,
  AUTH_STRATEGY_OPTIONS,
  JwtStrategy,
} from '@whale-admin/server-auth'
import { RBAC_CHECKER, RBAC_ERROR_FACTORY } from '@whale-admin/server-rbac'

import { isDev } from '~/config/env'
import { ConfigKeyPaths, ISecurityConfig } from '~/config/index'

import { authRuntimeProviders } from '~/modules/auth/auth-runtime.providers'
import { AccountController } from '~/modules/auth/controllers/account.controller'
import { AuthController } from '~/modules/auth/controllers/auth.controller'
import { CaptchaController } from '~/modules/auth/controllers/captcha.controller'
import { EmailController } from '~/modules/auth/controllers/email.controller'

import { AccessTokenEntity } from '~/modules/auth/entities/access-token.entity'
import { RefreshTokenEntity } from '~/modules/auth/entities/refresh-token.entity'
import { AccessTokenRepository } from '~/modules/auth/repositories/access-token.repository'
import { RefreshTokenRepository } from '~/modules/auth/repositories/refresh-token.repository'
import { AuthService } from '~/modules/auth/services/auth.service'
import { CaptchaService } from '~/modules/auth/services/captcha.service'
import { TokenService } from '~/modules/auth/services/token.service'
import { LogModule } from '~/modules/system/log/log.module'
import { MenuModule } from '~/modules/system/menu/menu.module'
import { RoleModule } from '~/modules/system/role/role.module'
import { UserModule } from '~/modules/user/user.module'

const controllers = [
  AuthController,
  AccountController,
  CaptchaController,
  EmailController,
]
const repositories = [AccessTokenRepository, RefreshTokenRepository]
const providers = [...repositories, AuthService, TokenService, CaptchaService, JwtStrategy, ...authRuntimeProviders]

@Module({
  imports: [
    TypeOrmModule.forFeature([AccessTokenEntity, RefreshTokenEntity]),
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService<ConfigKeyPaths>) => {
        const { jwtSecret, jwtExprire }
          = configService.get<ISecurityConfig>('security')

        return {
          secret: jwtSecret,
          signOptions: {
            expiresIn: `${jwtExprire}s`,
          },
          ignoreExpiration: isDev,
        }
      },
      inject: [ConfigService],
    }),
    UserModule,
    RoleModule,
    MenuModule,
    LogModule,
  ],
  controllers: [...controllers],
  providers,
  exports: [
    TypeOrmModule,
    JwtModule,
    ...repositories,
    AuthService,
    TokenService,
    CaptchaService,
    JwtStrategy,
    AUTH_STRATEGY_OPTIONS,
    AUTH_PRINCIPAL_READER,
    AUTH_GUARD_RUNTIME,
    AUTH_ERROR_FACTORY,
    RBAC_CHECKER,
    RBAC_ERROR_FACTORY,
  ],
})
export class AuthModule {}
