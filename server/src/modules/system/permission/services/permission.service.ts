import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { In, Repository } from 'typeorm'

import { MenuEntity } from '~/modules/system/menu/entities/menu.entity'
import { RoleEntity } from '~/modules/system/role/entities/role.entity'

import { IamPermissionRepository, PermissionDefinitionInput } from '../repositories/iam-permission.repository'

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
  async getCodesByRoleIds(roleIds: number[]): Promise<string[]> {
    return this.permissionRepository.findCodesByRoleIds(roleIds)
  }

  /** 管理员使用的全量权限码 */
  async getAllCodes(): Promise<string[]> {
    return this.permissionRepository.findAllCodes()
  }

  /**
   * 把角色的菜单选择转换为角色-权限关系。
   * 兼容旧后台：菜单仍然是导航和授权选择的 UI，但授权数据落到 IAM 表。
   */
  async syncRoleMenuPermissions(roleId: number, menuIds?: number[]): Promise<void> {
    let ids = menuIds

    if (ids === undefined) {
      const role = await this.roleRepository.findOne({
        where: { id: roleId },
        relations: ['menus'],
      })
      ids = role?.menus?.map(menu => menu.id) ?? []
    }

    const menus = ids.length
      ? await this.menuRepository.find({ where: { id: In(ids) } })
      : []
    const codes = this.extractCodes(menus.map(menu => menu.permission))

    await this.syncDefinitions(codes.map(code => ({
      code,
      name: code,
      group: 'menu',
      audience: 'admin',
      source: 'menu',
    })))

    const permissionIds = await this.permissionRepository.findIdsByCodes(codes)
    await this.permissionRepository.replaceRolePermissions(roleId, permissionIds)
  }

  /** 启动时或菜单变更后，重新同步所有角色的权限 */
  async syncAllRoleMenuPermissions(): Promise<void> {
    const roles = await this.roleRepository.find({ relations: ['menus'] })

    for (const role of roles) {
      const codes = this.extractCodes((role.menus ?? []).map(menu => menu.permission))

      await this.syncDefinitions(codes.map(code => ({
        code,
        name: code,
        group: 'menu',
        audience: 'admin',
        source: 'menu',
      })))

      const permissionIds = await this.permissionRepository.findIdsByCodes(codes)
      await this.permissionRepository.replaceRolePermissions(role.id, permissionIds)
    }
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
