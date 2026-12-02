import type { Provider } from '@nestjs/common'
import { MenuEntity, RBAC_MENU_PORT, RBAC_ROLE_PORT, RoleEntity } from '@whale-admin/server-access'

import { DataSource, In } from 'typeorm'

export const permissionPortProviders: Provider[] = [
  {
    provide: RBAC_MENU_PORT,
    inject: [DataSource],
    useFactory: (dataSource: DataSource) => ({
      findAllPermissionValues: async () => {
        const menus = await dataSource.getRepository(MenuEntity).find({
          select: ['permission'],
        })
        return menus.map(menu => menu.permission)
      },
      findByMenuIds: (ids: number[]) => dataSource.getRepository(MenuEntity).find({
        where: { id: In(ids) },
        select: ['id', 'permission'],
      }),
    }),
  },
  {
    provide: RBAC_ROLE_PORT,
    inject: [DataSource],
    useFactory: (dataSource: DataSource) => ({
      findRoleMenuIds: async (roleId: number) => {
        const role = await dataSource.getRepository(RoleEntity).findOne({
          where: { id: roleId },
          relations: ['menus'],
        })
        return role?.menus?.map(menu => menu.id) ?? []
      },
      findAllRoleMenus: async () => {
        const roles = await dataSource.getRepository(RoleEntity).find({
          relations: ['menus'],
        })
        return roles.map(role => ({
          roleId: role.id,
          menuIds: role.menus?.map(menu => menu.id) ?? [],
        }))
      },
    }),
  },
]
