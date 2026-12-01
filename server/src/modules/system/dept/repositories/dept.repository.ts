import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { TreeRepository } from 'typeorm'

import { BaseRepository } from '~/core/database/repository/base.repository'
import { DeptEntity } from '~/modules/system/dept/entities/dept.entity'

@Injectable()
export class DeptRepository extends BaseRepository<DeptEntity> {
  constructor(
    @InjectRepository(DeptEntity)
    repository: TreeRepository<DeptEntity>,
  ) {
    super(repository)
  }

  private get treeRepository(): TreeRepository<DeptEntity> {
    return this.repository as TreeRepository<DeptEntity>
  }

  findList(): Promise<DeptEntity[]> {
    return this.repository.find({ order: { orderNo: 'DESC' } })
  }

  findWithParent(id: number): Promise<DeptEntity | null> {
    return this.repository
      .createQueryBuilder('dept')
      .leftJoinAndSelect('dept.parent', 'parent')
      .where({ id })
      .getOne()
  }

  findById(id: number): Promise<DeptEntity | null> {
    return this.repository
      .createQueryBuilder('dept')
      .where({ id })
      .getOne()
  }

  async save(dept: Partial<DeptEntity>): Promise<DeptEntity> {
    return this.repository.save(dept)
  }

  async delete(id: number): Promise<void> {
    await this.repository.delete(id)
  }

  async countDescendants(dept: DeptEntity): Promise<number> {
    return this.treeRepository.countDescendants(dept)
  }

  searchByName(name: string): Promise<DeptEntity[]> {
    return this.repository
      .createQueryBuilder('dept')
      .where('dept.name like :name', { name: `%${name}%` })
      .getMany()
  }

  findTrees(depth: number): Promise<DeptEntity[]> {
    return this.treeRepository.findTrees({ depth, relations: ['parent'] })
  }

  findDescendantsTree(dept: DeptEntity): Promise<DeptEntity> {
    return this.treeRepository.findDescendantsTree(dept)
  }
}
