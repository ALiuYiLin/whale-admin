import type { PagerDto } from '@whale-admin/server-common/dto/pager.dto'
import type { Pagination } from '@whale-admin/server-common/pagination/pagination'
import { Injectable } from '@nestjs/common'

import { genAuthPrincipalKey } from '@whale-admin/server-common/cache/keys'
import { ROOT_ROLE_ID } from '@whale-admin/server-common/constants/system.constant'
import { InjectRedis } from '@whale-admin/server-common/decorators/inject-redis.decorator'
import Redis from 'ioredis'

import { AuthzSnapshotService } from '@whale-admin/server-authorization'
import { PermissionService } from '../../permission.service'
import type { RoleEntity } from '../entities/role.entity'
import type { RoleDto, RoleQueryDto, RoleUpdateDto } from '../dto/role.dto'
import { RoleRepository } from '../repositories/role.repository'

@Injectable()
export class RoleService {
  constructor(
    private readonly roleRepository: RoleRepository,
    private readonly permissionService: PermissionService,
    private readonly snapshot: AuthzSnapshotService,
    @InjectRedis()
    private readonly redis: Redis,
  ) {}

  async findAll(dto: PagerDto): Promise<Pagination<RoleEntity>> {
    return this.roleRepository.page(dto)
  }

  async list(dto: RoleQueryDto): Promise<Pagination<RoleEntity>> {
    return this.roleRepository.queryPage(dto)
  }

  async info(id: number) {
    const info = await this.roleRepository.info(id)
    const permissionCodes = await this.permissionService.getPermissionCodesByRoleId(id)
    return { ...info, permissionCodes }
  }

  async delete(id: number): Promise<void> {
    const userIds = await this.roleRepository.findUserIdsByRoleId(id)
    await this.roleRepository.delete(id)
    await this.invalidatePrincipals(userIds)
    await this.snapshot.reload()
  }

  async create(dto: RoleDto): Promise<{ roleId: number }> {
    const { codes, ...data } = dto
    const result = await this.roleRepository.create(data)
    if (codes)
      await this.permissionService.syncRolePermissions(result.roleId, codes)
    else
      await this.snapshot.reload()
    return result
  }

  async update(id: number, dto: RoleUpdateDto): Promise<void> {
    const { codes, ...data } = dto
    const userIds = await this.roleRepository.findUserIdsByRoleId(id)
    await this.roleRepository.update(id, data)
    if (codes)
      await this.permissionService.syncRolePermissions(id, codes)
    else
      await this.snapshot.reload()
    await this.invalidatePrincipals(userIds)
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

  private async invalidatePrincipals(userIds: number[]): Promise<void> {
    if (!userIds.length)
      return
    await this.redis.del(userIds.map(uid => genAuthPrincipalKey(uid)))
  }
}
