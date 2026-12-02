import { ConfigModule, ConfigService } from '@nestjs/config'
import { APP_GUARD } from '@nestjs/core'
import { JwtModule } from '@nestjs/jwt'

import {
  AUTH_ERROR_FACTORY,
  AUTH_GUARD_RUNTIME,
  AUTH_PRINCIPAL_READER,
  AUTH_STRATEGY_OPTIONS,
  JwtAuthGuard,
  MenuModule,
  AuthModule as PackageAuthModule,
  RBAC_CHECKER,
  RBAC_ERROR_FACTORY,
  RbacGuard,
  RoleModule,
  UserModule,
} from '@whale-admin/server-access'

import { isDev } from '@whale-admin/server-common/env'
import { defineExtension } from '@whale-admin/server-contracts'
import { ConfigKeyPaths, ISecurityConfig } from '~/config/index'
import { authPortProviders } from '~/modules/auth/auth-port.providers'
import { authRuntimeProviders } from '~/modules/auth/auth-runtime.providers'
import { LogModule } from '~/modules/system/log/log.module'

export function createAuthModule() {
  return PackageAuthModule.forRoot({
    imports: [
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
    providers: [
      ...authRuntimeProviders,
      ...authPortProviders,
      { provide: APP_GUARD, useClass: JwtAuthGuard },
      { provide: APP_GUARD, useClass: RbacGuard },
    ],
    exports: [
      AUTH_STRATEGY_OPTIONS,
      AUTH_PRINCIPAL_READER,
      AUTH_GUARD_RUNTIME,
      AUTH_ERROR_FACTORY,
      RBAC_CHECKER,
      RBAC_ERROR_FACTORY,
    ],
  })
}

export function createAuthExtension() {
  return defineExtension({
    name: 'auth',
    module: createAuthModule(),
  })
}
