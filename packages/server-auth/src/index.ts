import {
  createParamDecorator,
  SetMetadata,
  type ExecutionContext,
} from '@nestjs/common'

export const PUBLIC_KEY = '__public_key__'

export const PERMISSION_KEY = '__permission_key__'

export const RESOURCE_KEY = '__resource_key__'

export const ALLOW_ANON_KEY = '__allow_anon_permission_key__'

export const AuthStrategy = {
  LOCAL: 'local',
  LOCAL_EMAIL: 'local_email',
  LOCAL_PHONE: 'local_phone',

  JWT: 'jwt',

  GITHUB: 'github',
  GOOGLE: 'google',
} as const

export const Roles = {
  ADMIN: 'admin',
  USER: 'user',
} as const

export interface AuthUserInfo {
  uid: number
  pv?: number
  roles?: string[]
  exp?: number
  iat?: number
}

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
