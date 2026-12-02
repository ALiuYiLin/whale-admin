import type { DeptDto, DeptQueryDto } from '../dto/dept.dto'

import { Injectable } from '@nestjs/common'
import { ErrorEnum } from '@whale-admin/server-common/constants/error-code.constant'
import { BusinessException } from '@whale-admin/server-common/exceptions/biz.exception'
import { deleteEmptyChildren } from '@whale-admin/server-common/utils/list2tree.util'

import { DeptEntity } from '../entities/dept.entity'
import { DeptRepository } from '../repositories/dept.repository'

import { UserRepository } from '../../user/repositories/user.repository'

@Injectable()
export class DeptService {
  constructor(
    private readonly deptRepository: DeptRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async list(): Promise<DeptEntity[]> {
    return this.deptRepository.findList()
  }

  async info(id: number): Promise<DeptEntity> {
    const dept = await this.deptRepository.findWithParent(id)
    if (!dept)
      throw new BusinessException(ErrorEnum.DEPARTMENT_NOT_FOUND)

    return dept
  }

  async create({ parentId, ...data }: DeptDto): Promise<void> {
    const parent = await this.deptRepository.findById(parentId)
    await this.deptRepository.save({ ...data, parent })
  }

  async update(id: number, { parentId, ...data }: DeptDto): Promise<void> {
    const item = await this.deptRepository.findById(id)
    const parent = await this.deptRepository.findById(parentId)
    await this.deptRepository.save({ ...item, ...data, parent })
  }

  async delete(id: number): Promise<void> {
    await this.deptRepository.delete(id)
  }

  async countUserByDeptId(id: number): Promise<number> {
    return this.userRepository.countByDeptId(id)
  }

  async countChildDept(id: number): Promise<number> {
    const item = await this.deptRepository.findById(id)
    return (await this.deptRepository.countDescendants(item)) - 1
  }

  async getDeptTree(uid: number, { name }: DeptQueryDto): Promise<DeptEntity[]> {
    const tree: DeptEntity[] = []

    if (name) {
      const deptList = await this.deptRepository.searchByName(name)
      for (const dept of deptList)
        tree.push(await this.deptRepository.findDescendantsTree(dept))

      deleteEmptyChildren(tree)
      return tree
    }

    const deptTree = await this.deptRepository.findTrees(2)
    deleteEmptyChildren(deptTree)
    return deptTree
  }
}
