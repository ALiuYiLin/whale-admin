import type { MenuDto, MenuQueryDto, MenuUpdateDto } from '../dto/menu.dto'
import { Injectable } from '@nestjs/common'
import Redis from 'ioredis'

import { concat, isEmpty, uniq } from 'lodash'

import { RedisKeys } from '~/common/constants/cache.constant'
import { ErrorEnum } from '~/common/constants/error-code.constant'
import { InjectRedis } from '~/common/decorators/inject-redis.decorator'
import { BusinessException } from '~/common/exceptions/biz.exception'
import { deleteEmptyChildren } from '~/common/utils/index'
import { genAuthPermKey, genAuthTokenKey } from '~/core/cache/keys'

import { SseService } from '~/modules/sse/services/sse.service'

import { MenuEntity } from '~/modules/system/menu/entities/menu.entity'
import { MenuRepository } from '~/modules/system/menu/repositories/menu.repository'

import { RoleService } from '~/modules/system/role/services/role.service'
import { generatorMenu, generatorRouters } from '~/shared/permission/permission.util'

@Injectable()
export class MenuService {
  constructor(
    @InjectRedis() private readonly redis: Redis,
    private readonly menuRepository: MenuRepository,
    private readonly roleService: RoleService,
    private readonly sseService: SseService,
  ) {}

  /**
   * 获取所有菜单以及权限
   */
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
    const result = await this.menuRepository.create(menu)
    this.sseService.noticeClientToUpdateMenusByMenuIds([result.id])
  }

  async update(id: number, menu: MenuUpdateDto): Promise<void> {
    await this.menuRepository.update(id, menu)
    this.sseService.noticeClientToUpdateMenusByMenuIds([id])
  }

  /**
   * 根据角色获取所有菜单
   */
  async getMenus(uid: number) {
    const roleIds = await this.roleService.getRoleIdsByUser(uid)
    if (isEmpty(roleIds))
      return generatorRouters([])

    const menus = this.roleService.hasAdminRole(roleIds)
      ? await this.menuRepository.findAllOrdered()
      : await this.menuRepository.findByRoles(roleIds)

    return generatorRouters(menus)
  }

  /**
   * 检查菜单创建规则是否符合
   */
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

  /**
   * 查找当前菜单下的子菜单，目录以及菜单
   */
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

  /**
   * 获取某个菜单的信息
   */
  async getMenuItemInfo(mid: number): Promise<MenuEntity> {
    return this.menuRepository.findById(mid)
  }

  /**
   * 获取某个菜单以及关联的父菜单的信息
   */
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

  /**
   * 获取当前用户的所有权限
   */
  async getPermissions(uid: number): Promise<string[]> {
    const roleIds = await this.roleService.getRoleIdsByUser(uid)
    let permission: any[] = []
    let result: MenuEntity[] = []

    if (this.roleService.hasAdminRole(roleIds))
      result = await this.menuRepository.findPermissionMenus()
    else if (!isEmpty(roleIds))
      result = await this.menuRepository.findPermissionMenusByRoles(roleIds)

    if (!isEmpty(result)) {
      result.forEach((e) => {
        if (e.permission)
          permission = concat(permission, e.permission.split(','))
      })
      permission = uniq(permission)
    }
    return permission
  }

  async deleteMenuItem(mids: number[]): Promise<void> {
    await this.menuRepository.deleteMany(mids)
  }

  /**
   * 刷新指定用户ID的权限
   */
  async refreshPerms(uid: number): Promise<void> {
    const perms = await this.getPermissions(uid)
    const online = await this.redis.get(genAuthTokenKey(uid))
    if (online) {
      await this.redis.set(genAuthPermKey(uid), JSON.stringify(perms))
      this.sseService.noticeClientToUpdateMenusByUserIds([uid])
    }
  }

  /**
   * 刷新所有在线用户的权限
   */
  async refreshOnlineUserPerms(isNoticeUser = true): Promise<void> {
    const onlineUserIds: string[] = await this.redis.keys(genAuthTokenKey('*'))
    if (onlineUserIds && onlineUserIds.length > 0) {
      const promiseArr = onlineUserIds
        .map(i => Number.parseInt(i.split(RedisKeys.AUTH_TOKEN_PREFIX)[1]))
        .filter(i => i)
        .map(async (uid) => {
          const perms = await this.getPermissions(uid)
          await this.redis.set(genAuthPermKey(uid), JSON.stringify(perms))
          return uid
        })
      const uids = await Promise.all(promiseArr)
      if (isNoticeUser)
        this.sseService.noticeClientToUpdateMenusByUserIds(uids)
    }
  }

  async checkRoleByMenuId(id: number): Promise<boolean> {
    return this.menuRepository.hasRole(id)
  }
}
