import type { MenuDto, MenuQueryDto, MenuUpdateDto } from '../dto/menu.dto'
import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'

import { In, IsNull, Like, Not, Repository } from 'typeorm'
import { BaseRepository } from '~/core/database/repository/base.repository'
import { MenuEntity } from '~/modules/system/menu/entities/menu.entity'

@Injectable()
export class MenuRepository extends BaseRepository<MenuEntity> {
  constructor(
    @InjectRepository(MenuEntity)
    repository: Repository<MenuEntity>,
  ) {
    super(repository)
  }

  findList({ name, path, permission, component, status }: MenuQueryDto): Promise<MenuEntity[]> {
    return this.repository.find({
      where: {
        ...(name && { name: Like(`%${name}%`) }),
        ...(path && { path: Like(`%${path}%`) }),
        ...(permission && { permission: Like(`%${permission}%`) }),
        ...(component && { component: Like(`%${component}%`) }),
        ...(status !== undefined && status !== null ? { status } : null),
      },
      order: { orderNo: 'ASC' },
    })
  }

  async create(menu: MenuDto): Promise<MenuEntity> {
    return this.repository.save(menu)
  }

  async update(id: number, menu: MenuUpdateDto): Promise<void> {
    await this.repository.update(id, menu)
  }

  findAllOrdered(): Promise<MenuEntity[]> {
    return this.repository.find({ order: { orderNo: 'ASC' } })
  }

  findByRoles(roleIds: number[]): Promise<MenuEntity[]> {
    return this.repository
      .createQueryBuilder('menu')
      .innerJoinAndSelect('menu.roles', 'role')
      .andWhere('role.id IN (:...roleIds)', { roleIds })
      .orderBy('menu.order_no', 'ASC')
      .getMany()
  }

  findById(id: number): Promise<MenuEntity | null> {
    return this.repository.findOneBy({ id })
  }

  findByParentId(parentId: number): Promise<MenuEntity[]> {
    return this.repository.findBy({ parentId })
  }

  findByPath(path: string): Promise<MenuEntity | null> {
    return this.repository.findOneBy({ path })
  }

  async deleteMany(ids: number[]): Promise<void> {
    await this.repository.delete(ids)
  }

  findPermissionMenus(): Promise<MenuEntity[]> {
    return this.repository.findBy({
      permission: Not(IsNull()),
      type: In([1, 2]),
    })
  }

  findPermissionMenusByRoles(roleIds: number[]): Promise<MenuEntity[]> {
    return this.repository
      .createQueryBuilder('menu')
      .innerJoinAndSelect('menu.roles', 'role')
      .andWhere('role.id IN (:...roleIds)', { roleIds })
      .andWhere('menu.type IN (1,2)')
      .andWhere('menu.permission IS NOT NULL')
      .getMany()
  }

  async hasRole(id: number): Promise<boolean> {
    const menu = await this.repository.findOne({
      where: {
        roles: { id },
      },
    })
    return Boolean(menu)
  }
}
