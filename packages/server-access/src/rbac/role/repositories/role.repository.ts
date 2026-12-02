import type { RoleDto, RoleQueryDto, RoleUpdateDto } from '../dto/role.dto'
import type { PagerDto } from '@whale-admin/server-common/dto/pager.dto'
import type { Pagination } from '@whale-admin/server-common/pagination/pagination'
import { Injectable } from '@nestjs/common'

import { InjectEntityManager, InjectRepository } from '@nestjs/typeorm'
import { isEmpty, isNil } from 'lodash'
import { EntityManager, In, Like, Repository } from 'typeorm'
import { ROOT_ROLE_ID } from '@whale-admin/server-common/constants/system.constant'
import { BaseRepository } from '@whale-admin/server-db-core'
import { MenuEntity } from '../../menu/entities/menu.entity'
import { RoleEntity } from '../entities/role.entity'
import { paginate } from '@whale-admin/server-common/pagination/index'

@Injectable()
export class RoleRepository extends BaseRepository<RoleEntity> {
  constructor(
    @InjectRepository(RoleEntity)
    repository: Repository<RoleEntity>,
    @InjectRepository(MenuEntity)
    private readonly menuRepository: Repository<MenuEntity>,
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {
    super(repository)
  }

  page({ page, pageSize }: PagerDto): Promise<Pagination<RoleEntity>> {
    return paginate(this.repository, { page, pageSize })
  }

  async queryPage({ page, pageSize, name, value, remark, status }: RoleQueryDto): Promise<Pagination<RoleEntity>> {
    const queryBuilder = this.repository.createQueryBuilder('role').where({
      ...(name ? { name: Like(`%${name}%`) } : null),
      ...(value ? { value: Like(`%${value}%`) } : null),
      ...(remark ? { remark: Like(`%${remark}%`) } : null),
      ...(!isNil(status) ? { status } : null),
    })

    return paginate<RoleEntity>(queryBuilder, { page, pageSize })
  }

  async info(id: number) {
    const info = await this.repository
      .createQueryBuilder('role')
      .where({ id })
      .getOne()

    const menus = await this.menuRepository.find({
      where: { roles: { id } },
      select: ['id'],
    })

    return { ...info, menuIds: menus.map(m => m.id) }
  }

  async delete(id: number): Promise<void> {
    if (id === ROOT_ROLE_ID)
      throw new Error('不能删除超级管理员')
    await this.repository.delete(id)
  }

  async create({ menuIds, extraPermissionIds: _extraPermissionIds, ...data }: RoleDto): Promise<{ roleId: number }> {
    const role = await this.repository.save({
      ...data,
      menus: menuIds ? await this.menuRepository.findBy({ id: In(menuIds) }) : [],
    })
    return { roleId: role.id }
  }

  async update(id: number, { menuIds, extraPermissionIds: _extraPermissionIds, ...data }: RoleUpdateDto): Promise<void> {
    await this.repository.update(id, data)

    if (menuIds === undefined)
      return

    await this.entityManager.transaction(async (manager) => {
      const role = await this.repository.findOne({ where: { id } })
      role.menus = menuIds.length
        ? await this.menuRepository.findBy({ id: In(menuIds) })
        : []
      await manager.save(role)
    })
  }

  async findRoleIdsByUser(id: number): Promise<number[]> {
    const roles = await this.repository.find({ where: { users: { id } } })
    return isEmpty(roles) ? [] : roles.map(r => r.id)
  }

  findByMenuIds(menuIds: number[]): Promise<RoleEntity[]> {
    return this.repository.find({
      where: {
        menus: { id: In(menuIds) },
      },
    })
  }

  async findValuesByIds(ids: number[]): Promise<string[]> {
    if (isEmpty(ids))
      return []
    return (await this.repository.findBy({ id: In(ids) })).map(r => r.value)
  }

  async isAdminByUser(uid: number): Promise<boolean> {
    const roles = await this.repository.find({ where: { users: { id: uid } } })
    return !isEmpty(roles) && roles.some(r => r.id === ROOT_ROLE_ID)
  }

  async checkUserByRoleId(id: number): Promise<boolean> {
    return this.repository.exist({
      where: {
        users: {
          roles: { id },
        },
      },
    })
  }
}
