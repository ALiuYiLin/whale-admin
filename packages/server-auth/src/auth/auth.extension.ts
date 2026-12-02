import { APP_GUARD } from '@nestjs/core'

import { defineExtension } from '@whale-admin/server-contracts'

import { AuthModule, type AuthModuleOptions } from './auth.module'
import { JwtAuthGuard } from './jwt-auth.guard'
import { RbacGuard } from '@whale-admin/server-authorization'

export interface AuthExtensionOptions extends AuthModuleOptions {
  /**
   * 是否由 AuthExtension 注册全局认证/权限 Guard。
   * 默认 true；宿主自行注册时设为 false。
   */
  registerGuards?: boolean
}

export function createAuthExtension(options: AuthExtensionOptions = {}) {
  const { registerGuards = true, providers = [], ...moduleOptions } = options

  return defineExtension({
    name: 'auth',
    module: AuthModule.forRoot({
      ...moduleOptions,
      providers: [
        ...providers,
        ...(registerGuards
          ? [
              { provide: APP_GUARD, useClass: JwtAuthGuard },
              { provide: APP_GUARD, useClass: RbacGuard },
            ]
          : []),
      ],
    }),
  })
}
