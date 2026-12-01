import { Module } from '@nestjs/common'

import { ConfigModule, ConfigService } from '@nestjs/config'
import { JwtModule } from '@nestjs/jwt'
import { PassportModule } from '@nestjs/passport'
import { TypeOrmModule } from '@nestjs/typeorm'

import { isDev } from '~/config/env'
import { ConfigKeyPaths, ISecurityConfig } from '~/config/index'

import { AccessTokenEntity } from '~/modules/auth/entities/access-token.entity'
import { RefreshTokenEntity } from '~/modules/auth/entities/refresh-token.entity'
import { LogModule } from '../system/log/log.module'
import { MenuModule } from '../system/menu/menu.module'

import { RoleModule } from '../system/role/role.module'
import { UserModule } from '../user/user.module'
import { AccountController } from './controllers/account.controller'
import { AuthController } from './controllers/auth.controller'
import { CaptchaController } from './controllers/captcha.controller'
import { EmailController } from './controllers/email.controller'
import { AccessTokenRepository } from './repositories/access-token.repository'
import { RefreshTokenRepository } from './repositories/refresh-token.repository'
import { AuthService } from './services/auth.service'
import { CaptchaService } from './services/captcha.service'
import { TokenService } from './services/token.service'
import { JwtStrategy } from './strategies/jwt.strategy'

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
