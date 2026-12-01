import { Module } from '@nestjs/common'

import { ConfigModule, ConfigService } from '@nestjs/config'
import { JwtModule } from '@nestjs/jwt'
import { PassportModule } from '@nestjs/passport'
import { TypeOrmModule } from '@nestjs/typeorm'

import { isDev } from '~/config/env'
import { ConfigKeyPaths, ISecurityConfig } from '~/config/index'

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
import { JwtStrategy } from '~/modules/auth/strategies/jwt.strategy'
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
const providers = [AuthService, TokenService, CaptchaService]
const strategies = [JwtStrategy]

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
  providers: [...repositories, ...providers, ...strategies],
  exports: [TypeOrmModule, JwtModule, ...repositories, ...providers],
})
export class AuthModule {}
