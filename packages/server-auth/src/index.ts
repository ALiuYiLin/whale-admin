import {
  createParamDecorator,
  SetMetadata,
  type ExecutionContext,
} from '@nestjs/common'

import { ALLOW_ANON_KEY, PERMISSION_KEY, PUBLIC_KEY } from './constants'
import type { AuthUserInfo } from './types'

/** 接口无需登录 */
export function Public() {
  return SetMetadata(PUBLIC_KEY, true)
}

/** 接口需要登录，但不校验具体权限 */
export function AllowAnon() {
  return SetMetadata(ALLOW_ANON_KEY, true)
}

/** 控制器/接口需要的权限码 */
export function Perm(permission: string | string[]) {
  return SetMetadata(PERMISSION_KEY, permission)
}

export const AuthUser = createParamDecorator(
  (data: keyof AuthUserInfo | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<any>()
    const user = request.user as AuthUserInfo | undefined
    return data ? user?.[data] : user
  },
)

type TupleToObject<T extends string, P extends ReadonlyArray<string>> = {
  [K in Uppercase<P[number]>]: `${T}:${Lowercase<K>}`
}

type AddPrefixToObjectValue<T extends string, P extends Record<string, string>> = {
  [K in keyof P]: K extends string ? `${T}:${P[K]}` : never
}

let permissions: string[] = []

/**
 * 定义权限码并收集，便于前端/后端共享权限清单。
 */
export function definePermission<T extends string, U extends Record<string, string>>(modulePrefix: T, actionMap: U): AddPrefixToObjectValue<T, U>
export function definePermission<T extends string, U extends ReadonlyArray<string>>(modulePrefix: T, actions: U): TupleToObject<T, U>
export function definePermission(modulePrefix: string, actions: any) {
  if (Array.isArray(actions)) {
    const formats = actions.map(action => `${modulePrefix}:${action}`)
    permissions = [...new Set([...permissions, ...formats])]

    return actions.reduce<Record<string, string>>((prev, action) => {
      prev[action.toUpperCase()] = `${modulePrefix}:${action}`
      return prev
    }, {})
  }

  Object.entries(actions).forEach(([key, action]) => {
    actions[key] = `${modulePrefix}:${action}`
  })
  permissions = [...new Set([...permissions, ...Object.values<string>(actions)])]

  return actions
}

export function getDefinePermissions(): string[] {
  return permissions
}

export * from './constants'
export * from './types'
export * from './jwt.strategy'
export * from './jwt-auth.guard'

export * from './auth.ports'
export * from './auth.service'
export * from './token.service'
export * from './captcha.service'
