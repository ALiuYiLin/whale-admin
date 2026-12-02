import type { MenuDto, MenuQueryDto, MenuUpdateDto } from '../dto/menu.dto'
import { Injectable } from '@nestjs/common'

import { isEmpty } from 'lodash'
import { ErrorEnum } from '@whale-admin/server-common/constants/error-code.constant'
import { BusinessException } from '@whale-admin/server-common/exceptions/biz.exception'
import { deleteEmptyChildren } from '@whale-admin/server-common/utils/index'

import { MenuEntity } from '../entities/menu.entity'
import { MenuRepository } from '../repositories/menu.repository'
import { RoleService } from '../../role/services/role.service'
import { generatorMenu, generatorRouters } from '../../shared/permission/permission.util'

@Injectable()
export class MenuService {
  constructor(
    private readonly menuRepository: MenuRepository,
    private readonly roleService: RoleService,
  ) {}

  async list(query: MenuQueryDto): Promise<MenuEntity[]> {
    const menus = await this.menuRepository.findList(query)
    const menuList = generatorMenu(menus)

    if (!isEmpty(menuList)) {
      deleteEmptyChildren(menuList)
      return menuList
    }
    return menus
  }

  async create(menu: MenuDto): Promise<void> {
    await this.menuRepository.create(menu)
  }

  async update(id: number, menu: MenuUpdateDto): Promise<void> {
    await this.menuRepository.update(id, menu)
  }

  async getMenus(uid: number) {
    const roleIds = await this.roleService.getRoleIdsByUser(uid)
    if (isEmpty(roleIds))
      return generatorRouters([])

    const menus = this.roleService.hasAdminRole(roleIds)
      ? await this.menuRepository.findAllOrdered()
      : await this.menuRepository.findByRoles(roleIds)

    return generatorRouters(menus)
  }

  async check(dto: Partial<MenuDto>): Promise<void | never> {
    if (dto.type === 2 && !dto.parentId)
      throw new BusinessException(ErrorEnum.PERMISSION_REQUIRES_PARENT)

    if (dto.type === 1 && dto.parentId) {
      const parent = await this.getMenuItemInfo(dto.parentId)
      if (isEmpty(parent))
        throw new BusinessException(ErrorEnum.PARENT_MENU_NOT_FOUND)

      if (parent && parent.type === 1)
        throw new BusinessException(ErrorEnum.ILLEGAL_OPERATION_DIRECTORY_PARENT)
    }
  }

  async findChildMenus(mid: number): Promise<any> {
    const allMenus: any = []
    const menus = await this.menuRepository.findByParentId(mid)

    for (const menu of menus) {
      if (menu.type !== 2) {
        const c = await this.findChildMenus(menu.id)
        allMenus.push(c)
      }
      allMenus.push(menu.id)
    }
    return allMenus
  }

  async getMenuItemInfo(mid: number): Promise<MenuEntity> {
    return this.menuRepository.findById(mid)
  }

  async getMenuItemAndParentInfo(mid: number) {
    const menu = await this.menuRepository.findById(mid)
    let parentMenu: MenuEntity | undefined
    if (menu && menu.parentId)
      parentMenu = await this.menuRepository.findById(menu.parentId)

    return { menu, parentMenu }
  }

  async findRouterExist(path: string): Promise<boolean> {
    const menu = await this.menuRepository.findByPath(path)
    return !isEmpty(menu)
  }

  async deleteMenuItem(mids: number[]): Promise<void> {
    await this.menuRepository.deleteMany(mids)
  }

  async checkRoleByMenuId(id: number): Promise<boolean> {
    return this.menuRepository.hasRole(id)
  }
}
