import { Module, type DynamicModule, type Provider } from '@nestjs/common'
import { PassportModule } from '@nestjs/passport'
import { AuthzModule } from '@whale-admin/server-authorization'
import { TypeOrmModule } from '@nestjs/typeorm'

import { AccountController } from './controllers/account.controller'
import { AuthController } from './controllers/auth.controller'
import { CaptchaController } from './controllers/captcha.controller'
import { AccessTokenEntity } from './entities/access-token.entity'
import { RefreshTokenEntity } from './entities/refresh-token.entity'
import { JwtStrategy } from './jwt.strategy'
import { AccessTokenRepository } from './repositories/access-token.repository'
import { RefreshTokenRepository } from './repositories/refresh-token.repository'
import { AuthService } from './services/auth.service'
import { AuthRuntimeService } from './services/auth-runtime.service'
import { AuthSecurityService } from './services/auth-security.service'
import { CaptchaService } from './services/captcha.service'
import { TokenService } from './services/token.service'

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
        AuthzModule,
        TypeOrmModule.forFeature([AccessTokenEntity, RefreshTokenEntity]),
        PassportModule,
        ...(options.imports ?? []),
      ],
      controllers: [
        AuthController,
        AccountController,
        CaptchaController,
      ],
      providers: [
        AccessTokenRepository,
        RefreshTokenRepository,
        AuthService,
        AuthSecurityService,
        AuthRuntimeService,
        TokenService,
        CaptchaService,
        JwtStrategy,
        ...(options.providers ?? []),
      ],
      exports: [
        TypeOrmModule,
        AuthService,
        AuthSecurityService,
        AuthRuntimeService,
        TokenService,
        CaptchaService,
        JwtStrategy,
        ...(options.exports ?? []),
      ],
    }
  }
}
