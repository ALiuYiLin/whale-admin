import type { AuthExtensionOptions } from '@whale-admin/server-auth'
import { ConfigModule, ConfigService } from '@nestjs/config'

import { JwtModule } from '@nestjs/jwt'
import {
  AUTH_ERROR_FACTORY,
  AUTH_GUARD_RUNTIME,
  AUTH_STRATEGY_OPTIONS,
} from '@whale-admin/server-auth'
import { RBAC_ERROR_FACTORY } from '@whale-admin/server-authorization'
import { isDev } from '@whale-admin/server-common/env'
import { LogModule } from '@whale-admin/server-log'

import { MenuModule, RoleModule } from '@whale-admin/server-rbac'
import { UserModule } from '@whale-admin/server-user'
import { ConfigKeyPaths, ISecurityConfig } from '~/config/index'
import { authRuntimeProviders } from './auth-runtime.providers'
import { authSecurityProviders } from './auth-security.providers'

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
    ...authSecurityProviders,
  ],
  exports: [
    AUTH_STRATEGY_OPTIONS,
    AUTH_GUARD_RUNTIME,
    AUTH_ERROR_FACTORY,
    RBAC_ERROR_FACTORY,
  ],
}
