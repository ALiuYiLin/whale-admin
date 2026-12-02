import { Injectable } from '@nestjs/common'

import { AuthzSnapshotService } from '@whale-admin/server-authorization'

import type { IamPermissionEntity } from './entities/iam-permission.entity'
import { IamPermissionRepository, type PermissionDefinitionInput } from './repositories/iam-permission.repository'

@Injectable()
export class PermissionService {
  constructor(
    private readonly permissionRepository: IamPermissionRepository,
    private readonly snapshot: AuthzSnapshotService,
  ) {}

  async syncDefinitions(definitions: PermissionDefinitionInput[]): Promise<void> {
    await this.permissionRepository.upsertDefinitions(definitions)
  }

  async getCodesByRoleIds(roleIds: number[]): Promise<string[]> {
    return this.permissionRepository.findCodesByRoleIds(roleIds)
  }

  async getAllCodes(): Promise<string[]> {
    return this.permissionRepository.findAllCodes()
  }

  async listPermissions(): Promise<IamPermissionEntity[]> {
    return this.permissionRepository.findAll()
  }

  async getPermissionCodesByRoleId(roleId: number): Promise<string[]> {
    return this.permissionRepository.findCodesByRoleId(roleId)
  }

  async syncRolePermissions(roleId: number, codes: string[]): Promise<void> {
    const permissionIds = await this.permissionRepository.findIdsByCodes(codes)
    await this.permissionRepository.replaceRolePermissions(roleId, permissionIds)
    await this.permissionRepository.bumpPolicyVersion()
    await this.snapshot.reload()
  }
}
