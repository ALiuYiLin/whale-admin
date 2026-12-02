export type Audience = 'admin' | 'client'

export interface Principal {
  id: number
  type: Audience
  username?: string
  roles?: string[]
}

export interface PermissionDef {
  code: string
  name: string
  group: string
  audience: Audience
}

export interface AdminMenuDef {
  path: string
  name: string
  icon?: string
  permission?: string
  children?: AdminMenuDef[]
}

export interface MiddlewareDef {
  middleware: any
  forRoutes: string | string[]
}

export interface WhaleExtension {
  /** 扩展唯一名称，用于依赖校验与权限同步 */
  name: string
  /** 扩展的 Nest 模块（普通 Module 或 DynamicModule） */
  module: any
  /** 仅供文档/调试的默认路由前缀，实际路由由 Controller 决定 */
  prefix?: string
  permissions?: PermissionDef[]
  adminMenus?: AdminMenuDef[]
  middlewares?: MiddlewareDef[]
  /** 依赖的其他扩展名称 */
  requires?: string[]
}

export function defineExtension<T extends WhaleExtension>(extension: T): T {
  return extension
}

export const WHALE_EXTENSIONS = Symbol('WHALE_EXTENSIONS')
export * from './access'
