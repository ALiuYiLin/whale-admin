import { Injectable } from '@nestjs/common'

import { AuthzSnapshotService } from './authz-snapshot.service'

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

  async getCodesByRoleIds(roleIds: number[], audience?: string): Promise<string[]> {
    return this.permissionRepository.findCodesByRoleIds(roleIds, audience)
  }

  async getAllCodes(audience?: string): Promise<string[]> {
    return this.permissionRepository.findAllCodes(audience)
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
