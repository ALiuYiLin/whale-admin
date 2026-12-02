import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { In, Repository } from 'typeorm'

import { IamPermissionEntity } from '../entities/iam-permission.entity'
import { IamRolePermissionEntity } from '../entities/iam-role-permission.entity'

function splitCode(code: string): [string, string] {
  const index = code.lastIndexOf(':')
  if (index < 0)
    return [code, '']
  return [code.slice(0, index), code.slice(index + 1)]
}

export interface PermissionDefinitionInput {
  code: string
  name?: string
  group?: string
  audience?: string
  source?: string
  resource?: string
  action?: string
  status?: string
}

@Injectable()
export class IamPermissionRepository {
  constructor(
    @InjectRepository(IamPermissionEntity)
    private readonly permissionRepository: Repository<IamPermissionEntity>,
    @InjectRepository(IamRolePermissionEntity)
    private readonly rolePermissionRepository: Repository<IamRolePermissionEntity>,
  ) {}

  async upsertDefinitions(definitions: PermissionDefinitionInput[]): Promise<void> {
    if (!definitions.length)
      return

    for (const definition of definitions) {
      const existing = await this.permissionRepository.findOne({
        where: { code: definition.code },
      })

      const [resource, action] = splitCode(definition.code)
      const values = {
        name: definition.name || definition.code,
        groupName: definition.group || 'system',
        audience: definition.audience || 'admin',
        source: definition.source || 'system',
        resource: definition.resource || resource,
        action: definition.action || action,
        status: definition.status || 'active',
      }

      if (existing) {
        await this.permissionRepository.update(existing.id, values)
      }
      else {
        await this.permissionRepository.save(
          this.permissionRepository.create({
            code: definition.code,
            ...values,
          }),
        )
      }
    }
  }

  async findAllCodes(audience?: string): Promise<string[]> {
    const rows = await this.permissionRepository.find({
      where: audience ? { audience } : {},
      select: ['code'],
    })
    return rows.map(row => row.code)
  }

  async findAll(): Promise<IamPermissionEntity[]> {
    return this.permissionRepository.find({
      order: { groupName: 'ASC', code: 'ASC' },
    })
  }

  async findCodesByRoleIds(roleIds: number[], audience?: string): Promise<string[]> {
    if (!roleIds.length)
      return []

    const query = this.permissionRepository
      .createQueryBuilder('permission')
      .innerJoin(
        IamRolePermissionEntity,
        'rolePermission',
        'rolePermission.permission_id = permission.id',
      )
      .select('permission.code', 'code')
      .where('rolePermission.role_id IN (:...roleIds)', { roleIds })
      .andWhere('permission.status = :status', { status: 'active' })

    if (audience)
      query.andWhere('permission.audience = :audience', { audience })

    const rows = await query.getRawMany<{ code: string }>()
    return [...new Set(rows.map(row => row.code))]
  }

  async findCodesByRoleId(roleId: number): Promise<string[]> {
    return this.findCodesByRoleIds([roleId])
  }

  async findIdsByCodes(codes: string[]): Promise<number[]> {
    if (!codes.length)
      return []

    const rows = await this.permissionRepository.find({
      where: { code: In(codes), status: 'active' },
      select: ['id'],
    })
    return rows.map(row => row.id)
  }

  async findIdsByRoleId(roleId: number, source?: string): Promise<number[]> {
    const query = this.permissionRepository
      .createQueryBuilder('permission')
      .innerJoin(
        IamRolePermissionEntity,
        'rolePermission',
        'rolePermission.permission_id = permission.id',
      )
      .select('permission.id', 'id')
      .where('rolePermission.role_id = :roleId', { roleId })

    if (source)
      query.andWhere('permission.source = :source', { source })

    const rows = await query.getRawMany<{ id: number }>()
    return rows.map(row => row.id)
  }

  async findExistingIds(ids: number[]): Promise<number[]> {
    if (!ids.length)
      return []

    const rows = await this.permissionRepository.find({
      where: { id: In(ids) },
      select: ['id'],
    })
    return rows.map(row => row.id)
  }

  async bumpPolicyVersion(): Promise<void> {
    await this.permissionRepository.manager.query('UPDATE iam_policy_version SET version = version + 1 WHERE id = 1')
  }

  async replaceRolePermissions(roleId: number, permissionIds: number[]): Promise<void> {
    await this.rolePermissionRepository.manager.transaction(async (manager) => {
      await manager.delete(IamRolePermissionEntity, { roleId })

      if (permissionIds.length) {
        await manager.insert(
          IamRolePermissionEntity,
          permissionIds.map(permissionId => ({ roleId, permissionId })),
        )
      }
    })
  }
}
