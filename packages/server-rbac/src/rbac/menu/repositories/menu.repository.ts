import type { MenuDto, MenuQueryDto, MenuUpdateDto } from '../dto/menu.dto'
import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'

import { Like, Repository } from 'typeorm'
import { BaseRepository } from '@whale-admin/server-db-core'
import { MenuEntity } from '../entities/menu.entity'

@Injectable()
export class MenuRepository extends BaseRepository<MenuEntity> {
  constructor(
    @InjectRepository(MenuEntity)
    repository: Repository<MenuEntity>,
  ) {
    super(repository)
  }

  findList({ name, path, component, status }: MenuQueryDto): Promise<MenuEntity[]> {
    return this.repository.find({
      where: {
        ...(name && { name: Like(`%${name}%`) }),
        ...(path && { path: Like(`%${path}%`) }),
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

  async hasRole(id: number): Promise<boolean> {
    const menu = await this.repository.findOne({
      where: {
        roles: { id },
      },
    })
    return Boolean(menu)
  }
}
