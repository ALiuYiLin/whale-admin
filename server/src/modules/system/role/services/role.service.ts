import type { RoleDto, RoleQueryDto, RoleUpdateDto } from '../dto/role.dto'

import type { PagerDto } from '~/common/dto/pager.dto'
import type { RoleEntity } from '~/modules/system/role/entities/role.entity'
import type { Pagination } from '~/shared/pagination/pagination'
import { Injectable } from '@nestjs/common'
import { ROOT_ROLE_ID } from '~/common/constants/system.constant'

import { PermissionService } from '~/modules/system/permission/services/permission.service'
import { RoleRepository } from '~/modules/system/role/repositories/role.repository'

@Injectable()
export class RoleService {
  constructor(
    private readonly roleRepository: RoleRepository,
    private readonly permissionService: PermissionService,
  ) {}

  async findAll(dto: PagerDto): Promise<Pagination<RoleEntity>> {
    return this.roleRepository.page(dto)
  }

  async list(dto: RoleQueryDto): Promise<Pagination<RoleEntity>> {
    return this.roleRepository.queryPage(dto)
  }

  async info(id: number) {
    const info = await this.roleRepository.info(id)
    const permissionIds = await this.permissionService.getPermissionIdsByRoleId(id)
    const extraPermissionIds = await this.permissionService.getExtraPermissionIds(id)

    return { ...info, permissionIds, extraPermissionIds }
  }

  async delete(id: number): Promise<void> {
    await this.roleRepository.delete(id)
  }

  async create(dto: RoleDto): Promise<{ roleId: number }> {
    const result = await this.roleRepository.create(dto)
    await this.permissionService.syncRolePermissions(result.roleId, dto.menuIds, dto.extraPermissionIds)
    return result
  }

  async update(id: number, dto: RoleUpdateDto): Promise<void> {
    await this.roleRepository.update(id, dto)
    await this.permissionService.syncRolePermissions(id, dto.menuIds, dto.extraPermissionIds)
  }

  async getRoleIdsByUser(id: number): Promise<number[]> {
    return this.roleRepository.findRoleIdsByUser(id)
  }

  async getRoleValues(ids: number[]): Promise<string[]> {
    return this.roleRepository.findValuesByIds(ids)
  }

  async getRoleValuesByUser(uid: number): Promise<string[]> {
    const roleIds = await this.getRoleIdsByUser(uid)
    return this.getRoleValues(roleIds)
  }

  async isAdminRoleByUser(uid: number): Promise<boolean> {
    return this.roleRepository.isAdminByUser(uid)
  }

  hasAdminRole(rids: number[]): boolean {
    return rids.includes(ROOT_ROLE_ID)
  }

  async checkUserByRoleId(id: number): Promise<boolean> {
    return this.roleRepository.checkUserByRoleId(id)
  }
}
