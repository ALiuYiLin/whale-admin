import type { AuthExtensionOptions } from '@whale-admin/server-access'
import { ConfigModule, ConfigService } from '@nestjs/config'

import { JwtModule } from '@nestjs/jwt'
import {
  AUTH_ERROR_FACTORY,
  AUTH_GUARD_RUNTIME,
  AUTH_STRATEGY_OPTIONS,

  MenuModule,
  RBAC_CHECKER,
  RBAC_ERROR_FACTORY,
  RoleModule,
  UserModule,
} from '@whale-admin/server-access'

import { isDev } from '@whale-admin/server-common/env'
import { LogModule } from '@whale-admin/server-log'
import { ConfigKeyPaths, ISecurityConfig } from '~/config/index'
import { authPortProviders } from './auth-port.providers'
import { authRuntimeProviders } from './auth-runtime.providers'

export const authExtensionOptions: AuthExtensionOptions = {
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
  ],
  exports: [
    AUTH_STRATEGY_OPTIONS,
    AUTH_GUARD_RUNTIME,
    AUTH_ERROR_FACTORY,
    RBAC_CHECKER,
    RBAC_ERROR_FACTORY,
  ],
}
