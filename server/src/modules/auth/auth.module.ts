import { ConfigModule, ConfigService } from '@nestjs/config'
import { JwtModule } from '@nestjs/jwt'

import {
  AUTH_ERROR_FACTORY,
  AUTH_GUARD_RUNTIME,
  AUTH_PRINCIPAL_READER,
  AUTH_STRATEGY_OPTIONS,
  AuthModule as PackageAuthModule,
} from '@whale-admin/server-auth'
import { RBAC_CHECKER, RBAC_ERROR_FACTORY } from '@whale-admin/server-rbac'

import { isDev } from '~/config/env'
import { ConfigKeyPaths, ISecurityConfig } from '~/config/index'
import { authPortProviders } from '~/modules/auth/auth-port.providers'
import { authRuntimeProviders } from '~/modules/auth/auth-runtime.providers'
import { LogModule } from '~/modules/system/log/log.module'
import { MenuModule } from '~/modules/system/menu/menu.module'
import { RoleModule } from '~/modules/system/role/role.module'
import { UserModule } from '~/modules/user/user.module'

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
    providers: [...authRuntimeProviders, ...authPortProviders],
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
