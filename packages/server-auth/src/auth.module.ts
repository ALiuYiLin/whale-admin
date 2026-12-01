import { Module, type DynamicModule, type Provider } from '@nestjs/common'
import { PassportModule } from '@nestjs/passport'
import { TypeOrmModule } from '@nestjs/typeorm'

import { AccountController } from './controllers/account.controller'
import { AuthController } from './controllers/auth.controller'
import { CaptchaController } from './controllers/captcha.controller'
import { EmailController } from './controllers/email.controller'
import { AccessTokenEntity } from './entities/access-token.entity'
import { RefreshTokenEntity } from './entities/refresh-token.entity'
import { JwtStrategy } from './jwt.strategy'
import { AccessTokenRepository } from './repositories/access-token.repository'
import { RefreshTokenRepository } from './repositories/refresh-token.repository'
import { AuthService } from './auth.service'
import { CaptchaService } from './captcha.service'
import { TokenService } from './token.service'

export interface AuthModuleOptions {
  imports?: any[]
  providers?: Provider[]
  exports?: any[]
}

@Module({})
export class AuthModule {
  static forRoot(options: AuthModuleOptions = {}): DynamicModule {
    return {
      module: AuthModule,
      imports: [
        TypeOrmModule.forFeature([AccessTokenEntity, RefreshTokenEntity]),
        PassportModule,
        ...(options.imports ?? []),
      ],
      controllers: [
        AuthController,
        AccountController,
        CaptchaController,
        EmailController,
      ],
      providers: [
        AccessTokenRepository,
        RefreshTokenRepository,
        AuthService,
        TokenService,
        CaptchaService,
        JwtStrategy,
        ...(options.providers ?? []),
      ],
      exports: [
        TypeOrmModule,
        AccessTokenRepository,
        RefreshTokenRepository,
        AuthService,
        TokenService,
        CaptchaService,
        JwtStrategy,
        ...(options.exports ?? []),
      ],
    }
  }
}
