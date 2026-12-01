import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { isEmpty } from 'lodash'
import { Repository, TreeRepository } from 'typeorm'

import { ErrorEnum } from '~/common/constants/error-code.constant'
import { BusinessException } from '~/common/exceptions/biz.exception'
import { deleteEmptyChildren } from '~/common/utils/list2tree.util'
import { DeptDto, DeptQueryDto } from '~/dto/dept.dto'

import { DeptEntity } from '~/entities/dept.entity'

import { UserEntity } from '~/entities/user.entity'

@Injectable()
export class DeptService {
  constructor(
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(DeptEntity)
    private deptRepository: TreeRepository<DeptEntity>,
  ) {}

  async list(): Promise<DeptEntity[]> {
    return this.deptRepository.find({ order: { orderNo: 'DESC' } })
  }

  async info(id: number): Promise<DeptEntity> {
    const dept = await this.deptRepository
      .createQueryBuilder('dept')
      .leftJoinAndSelect('dept.parent', 'parent')
      .where({ id })
      .getOne()

    if (isEmpty(dept))
      throw new BusinessException(ErrorEnum.DEPARTMENT_NOT_FOUND)

    return dept
  }

  async create({ parentId, ...data }: DeptDto): Promise<void> {
    const parent = await this.deptRepository
      .createQueryBuilder('dept')
      .where({ id: parentId })
      .getOne()

    await this.deptRepository.save({
      ...data,
      parent,
    })
  }

  async update(id: number, { parentId, ...data }: DeptDto): Promise<void> {
    const item = await this.deptRepository
      .createQueryBuilder('dept')
      .where({ id })
      .getOne()

    const parent = await this.deptRepository
      .createQueryBuilder('dept')
      .where({ id: parentId })
      .getOne()

    await this.deptRepository.save({
      ...item,
      ...data,
      parent,
    })
  }

  async delete(id: number): Promise<void> {
    await this.deptRepository.delete(id)
  }

  /**
   * 根据部门查询关联的用户数量
   */
  async countUserByDeptId(id: number): Promise<number> {
    return this.userRepository.countBy({ dept: { id } })
  }

  /**
   * 查找当前部门下的子部门数量
   */
  async countChildDept(id: number): Promise<number> {
    const item = await this.deptRepository.findOneBy({ id })
    return (await this.deptRepository.countDescendants(item)) - 1
  }

  /**
   * 获取部门列表树结构
   */
  async getDeptTree(
    uid: number,
    { name }: DeptQueryDto,
  ): Promise<DeptEntity[]> {
    const tree: DeptEntity[] = []

    if (name) {
      const deptList = await this.deptRepository
        .createQueryBuilder('dept')
        .where('dept.name like :name', { name: `%${name}%` })
        .getMany()

      for (const dept of deptList) {
        const deptTree = await this.deptRepository.findDescendantsTree(dept)
        tree.push(deptTree)
      }

      deleteEmptyChildren(tree)

      return tree
    }

    const deptTree = await this.deptRepository.findTrees({
      depth: 2,
      relations: ['parent'],
    })

    deleteEmptyChildren(deptTree)

    return deptTree
  }
}
