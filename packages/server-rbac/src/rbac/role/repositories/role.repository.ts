import type { PagerDto } from '@whale-admin/server-common/dto/pager.dto'
import type { Pagination } from '@whale-admin/server-common/pagination/pagination'
import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { isEmpty, isNil } from 'lodash'
import { In, Like, Repository } from 'typeorm'

import { ROOT_ROLE_ID } from '@whale-admin/server-common/constants/system.constant'
import { paginate } from '@whale-admin/server-common/pagination/index'
import { BaseRepository } from '@whale-admin/server-db-core'

import { RoleEntity } from '../entities/role.entity'
import type { RoleDto, RoleQueryDto, RoleUpdateDto } from '../dto/role.dto'

@Injectable()
export class RoleRepository extends BaseRepository<RoleEntity> {
  constructor(
    @InjectRepository(RoleEntity)
    repository: Repository<RoleEntity>,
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
    return this.repository.createQueryBuilder('role').where({ id }).getOne()
  }

  async delete(id: number): Promise<void> {
    if (id === ROOT_ROLE_ID)
      throw new Error('不能删除超级管理员')
    await this.repository.delete(id)
  }

  async create(data: RoleDto): Promise<{ roleId: number }> {
    const role = await this.repository.save({ ...data })
    return { roleId: role.id }
  }

  async update(id: number, data: RoleUpdateDto): Promise<void> {
    await this.repository.update(id, data)
  }

  async findRoleIdsByUser(id: number): Promise<number[]> {
    const rows = await this.repository
      .createQueryBuilder('role')
      .innerJoin('sys_user_roles', 'ur', 'ur.role_id = role.id')
      .where('ur.user_id = :id', { id })
      .select('role.id', 'id')
      .getRawMany<{ id: number }>()
    return rows.map(row => row.id)
  }

  async findValuesByIds(ids: number[]): Promise<string[]> {
    if (isEmpty(ids))
      return []
    return (await this.repository.findBy({ id: In(ids) })).map(r => r.value)
  }

  async findUserIdsByRoleId(roleId: number): Promise<number[]> {
    const rows = await this.repository
      .createQueryBuilder('role')
      .innerJoin('sys_user_roles', 'ur', 'ur.role_id = role.id')
      .where('role.id = :roleId', { roleId })
      .select('ur.user_id', 'userId')
      .getRawMany<{ userId: number }>()
    return rows.map(row => row.userId)
  }

  async isAdminByUser(uid: number): Promise<boolean> {
    const count = await this.repository
      .createQueryBuilder('role')
      .innerJoin('sys_user_roles', 'ur', 'ur.role_id = role.id')
      .where('ur.user_id = :uid', { uid })
      .andWhere('role.id = :roleId', { roleId: ROOT_ROLE_ID })
      .getCount()
    return count > 0
  }

  async checkUserByRoleId(id: number): Promise<boolean> {
    const count = await this.repository
      .createQueryBuilder('role')
      .innerJoin('sys_user_roles', 'ur', 'ur.role_id = role.id')
      .where('role.id = :id', { id })
      .getCount()
    return count > 0
  }
}
