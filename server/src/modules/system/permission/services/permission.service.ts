import type { IamPermissionEntity } from '../entities/iam-permission.entity'
import type { PermissionDefinitionInput } from '../repositories/iam-permission.repository'
import { Injectable } from '@nestjs/common'

import { InjectRepository } from '@nestjs/typeorm'
import { In, Repository } from 'typeorm'

import { MenuEntity } from '~/modules/system/menu/entities/menu.entity'
import { RoleEntity } from '~/modules/system/role/entities/role.entity'
import { IamPermissionRepository } from '../repositories/iam-permission.repository'

@Injectable()
export class PermissionService {
  constructor(
    private readonly permissionRepository: IamPermissionRepository,
    @InjectRepository(MenuEntity)
    private readonly menuRepository: Repository<MenuEntity>,
    @InjectRepository(RoleEntity)
    private readonly roleRepository: Repository<RoleEntity>,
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

  /** 把 sys_menu.permission 中的权限码同步到 iam_permission，来源标记为 menu */
  async syncMenuDefinitions(): Promise<void> {
    const menus = await this.menuRepository.find({ select: ['permission'] })
    const codes = this.extractCodes(menus.map(menu => menu.permission))

    await this.syncDefinitions(codes.map(code => ({
      code,
      name: code,
      group: 'menu',
      audience: 'admin',
      source: 'menu',
    })))
  }

  /** 角色拥有的权限码，来自 iam_role_permission，而不是菜单关联 */
  async getCodesByRoleIds(roleIds: number[], audience?: string): Promise<string[]> {
    return this.permissionRepository.findCodesByRoleIds(roleIds, audience)
  }

  /** 管理员使用的全量权限码 */
  async getAllCodes(audience?: string): Promise<string[]> {
    return this.permissionRepository.findAllCodes(audience)
  }

  async listPermissions(): Promise<IamPermissionEntity[]> {
    return this.permissionRepository.findAll()
  }

  async getPermissionIdsByRoleId(roleId: number): Promise<number[]> {
    return this.permissionRepository.findIdsByRoleId(roleId)
  }

  /** 角色身上“非菜单来源”的权限，当前用于扩展权限 */
  async getExtraPermissionIds(roleId: number): Promise<number[]> {
    return this.permissionRepository.findIdsByRoleId(roleId, 'extension')
  }

  /**
   * 角色权限 = 菜单权限 + 扩展权限。
   * extraPermissionIds 为 undefined 时保留当前扩展权限，避免菜单变更时误删扩展授权。
   */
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

  /** 兼容旧调用：只按菜单同步，但保留已有扩展权限 */
  async syncRoleMenuPermissions(roleId: number, menuIds?: number[]): Promise<void> {
    await this.syncRolePermissions(roleId, menuIds)
  }

  /** 启动时或菜单变更后，重新同步所有角色的权限 */
  async syncAllRoleMenuPermissions(): Promise<void> {
    const roles = await this.roleRepository.find({ relations: ['menus'] })

    for (const role of roles) {
      const menuPermissionIds = await this.getMenuPermissionIds(
        (role.menus ?? []).map(menu => menu.id),
      )
      const extras = await this.getExtraPermissionIds(role.id)
      const permissionIds = [...new Set([...menuPermissionIds, ...extras])]

      await this.permissionRepository.replaceRolePermissions(role.id, permissionIds)
    }
  }

  private async resolveMenuIds(roleId: number, menuIds?: number[]): Promise<number[]> {
    if (menuIds !== undefined)
      return menuIds

    const role = await this.roleRepository.findOne({
      where: { id: roleId },
      relations: ['menus'],
    })
    return role?.menus?.map(menu => menu.id) ?? []
  }

  private async getMenuPermissionIds(menuIds: number[]): Promise<number[]> {
    const menus = menuIds.length
      ? await this.menuRepository.find({ where: { id: In(menuIds) } })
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
