import { Inject, Injectable } from '@nestjs/common'

import type { IamPermissionEntity } from './entities/iam-permission.entity'
import {
  RBAC_MENU_PORT,
  RBAC_ROLE_PORT,
  type RbacMenuPort,
  type RbacRolePort,
} from './rbac.ports'
import { IamPermissionRepository, type PermissionDefinitionInput } from './repositories/iam-permission.repository'

@Injectable()
export class PermissionService {
  constructor(
    private readonly permissionRepository: IamPermissionRepository,
    @Inject(RBAC_MENU_PORT)
    private readonly menuPort: RbacMenuPort,
    @Inject(RBAC_ROLE_PORT)
    private readonly rolePort: RbacRolePort,
  ) {}

  async syncDefinitions(definitions: PermissionDefinitionInput[]): Promise<void> {
    await this.permissionRepository.upsertDefinitions(
      definitions
        .filter(item => item.code)
        .map(item => ({
          code: item.code,
          name: item.name || item.code,
          group: item.group || 'system',
          audience: item.audience || 'admin',
          source: item.source || 'system',
        })),
    )
  }

  /** 把菜单中的权限码同步到 iam_permission，来源标记为 menu */
  async syncMenuDefinitions(): Promise<void> {
    const codes = this.extractCodes(await this.menuPort.findAllPermissionValues())

    await this.syncDefinitions(codes.map(code => ({
      code,
      name: code,
      group: 'menu',
      audience: 'admin',
      source: 'menu',
    })))
  }

  async getCodesByRoleIds(roleIds: number[], audience?: string): Promise<string[]> {
    return this.permissionRepository.findCodesByRoleIds(roleIds, audience)
  }

  async getAllCodes(audience?: string): Promise<string[]> {
    return this.permissionRepository.findAllCodes(audience)
  }

  async listPermissions(): Promise<IamPermissionEntity[]> {
    return this.permissionRepository.findAll()
  }

  async getPermissionIdsByRoleId(roleId: number): Promise<number[]> {
    return this.permissionRepository.findIdsByRoleId(roleId)
  }

  async getExtraPermissionIds(roleId: number): Promise<number[]> {
    return this.permissionRepository.findIdsByRoleId(roleId, 'extension')
  }

  async syncRolePermissions(
    roleId: number,
    menuIds?: number[],
    extraPermissionIds?: number[],
  ): Promise<void> {
    const menuPermissionIds = await this.getMenuPermissionIds(
      await this.resolveMenuIds(roleId, menuIds),
    )

    const extras = extraPermissionIds === undefined
      ? await this.getExtraPermissionIds(roleId)
      : await this.permissionRepository.findExistingIds(extraPermissionIds)

    const permissionIds = [...new Set([...menuPermissionIds, ...extras])]
    await this.permissionRepository.replaceRolePermissions(roleId, permissionIds)
  }

  async syncRoleMenuPermissions(roleId: number, menuIds?: number[]): Promise<void> {
    await this.syncRolePermissions(roleId, menuIds)
  }

  async syncAllRoleMenuPermissions(): Promise<void> {
    const roles = await this.rolePort.findAllRoleMenus()

    for (const role of roles) {
      const menuPermissionIds = await this.getMenuPermissionIds(role.menuIds)
      const extras = await this.getExtraPermissionIds(role.roleId)
      const permissionIds = [...new Set([...menuPermissionIds, ...extras])]

      await this.permissionRepository.replaceRolePermissions(role.roleId, permissionIds)
    }
  }

  private async resolveMenuIds(roleId: number, menuIds?: number[]): Promise<number[]> {
    if (menuIds !== undefined)
      return menuIds

    return this.rolePort.findRoleMenuIds(roleId)
  }

  private async getMenuPermissionIds(menuIds: number[]): Promise<number[]> {
    const menus = menuIds.length
      ? await this.menuPort.findByMenuIds(menuIds)
      : []
    const codes = this.extractCodes(menus.map(menu => menu.permission))

    await this.syncDefinitions(codes.map(code => ({
      code,
      name: code,
      group: 'menu',
      audience: 'admin',
      source: 'menu',
    })))

    return this.permissionRepository.findIdsByCodes(codes)
  }

  private extractCodes(values: Array<string | null | undefined>): string[] {
    return [...new Set(
      values
        .flatMap(value => (value ?? '').split(','))
        .map(value => value.trim())
        .filter(Boolean),
    )]
  }
}
