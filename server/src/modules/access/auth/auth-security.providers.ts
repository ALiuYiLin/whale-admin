import type { Provider } from '@nestjs/common'
import type { ConfigKeyPaths, IAppConfig, ISecurityConfig } from '~/config/index'
import { ConfigService } from '@nestjs/config'

import { AUTH_SECURITY_OPTIONS } from '@whale-admin/server-auth'

export const authSecurityProviders: Provider[] = [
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
]
