export interface RbacMenuRecord {
  id: number
  permission?: string | null
}

export interface RbacMenuPort {
  findAllPermissionValues: () => Promise<Array<string | null | undefined>>
  findByMenuIds: (ids: number[]) => Promise<RbacMenuRecord[]>
}

export interface RbacRoleMenuRecord {
  roleId: number
  menuIds: number[]
}

export interface RbacRolePort {
  findRoleMenuIds: (roleId: number) => Promise<number[]>
  findAllRoleMenus: () => Promise<RbacRoleMenuRecord[]>
}

export const RBAC_MENU_PORT = Symbol('WHALE_RBAC_MENU_PORT')
export const RBAC_ROLE_PORT = Symbol('WHALE_RBAC_ROLE_PORT')
