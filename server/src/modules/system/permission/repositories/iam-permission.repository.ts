import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { In, Repository } from 'typeorm'

import { IamPermissionEntity } from '../entities/iam-permission.entity'
import { IamRolePermissionEntity } from '../entities/iam-role-permission.entity'

export interface PermissionDefinitionInput {
  code: string
  name: string
  group: string
  audience: string
  source: string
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

      if (existing) {
        await this.permissionRepository.update(existing.id, {
          name: definition.name,
          groupName: definition.group,
          audience: definition.audience,
          source: definition.source,
        })
      }
      else {
        await this.permissionRepository.save(
          this.permissionRepository.create({
            code: definition.code,
            name: definition.name,
            groupName: definition.group,
            audience: definition.audience,
            source: definition.source,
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

    if (audience)
      query.andWhere('permission.audience = :audience', { audience })

    const rows = await query.getRawMany<{ code: string }>()

    return [...new Set(rows.map(row => row.code))]
  }

  async findIdsByCodes(codes: string[]): Promise<number[]> {
    if (!codes.length)
      return []

    const rows = await this.permissionRepository.find({
      where: { code: In(codes) },
      select: ['id'],
    })
    return rows.map(row => row.id)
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
