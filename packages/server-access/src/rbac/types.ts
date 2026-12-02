import { PERMISSION_KEY, Perm as PermissionDecorator } from '@whale-admin/server-contracts'

/** 权限元数据 key（与 server-auth 的 Perm 共用） */
export { PERMISSION_KEY }

/** 声明接口所需权限，与 Perm 等价 */
export function RequirePermissions(permissions: string | string[]) {
  return PermissionDecorator(permissions)
}

export interface RbacChecker {
  getRoles(uid: number): Promise<string[]>
  getPermissions(uid: number): Promise<string[]>
}

export interface RbacErrorFactory {
  unauthorized: () => Error
  forbidden: () => Error
}

export const RBAC_CHECKER = Symbol('WHALE_RBAC_CHECKER')

export const RBAC_ERROR_FACTORY = Symbol('WHALE_RBAC_ERROR_FACTORY')
