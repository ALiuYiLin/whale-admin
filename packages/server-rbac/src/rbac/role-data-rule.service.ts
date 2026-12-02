import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'

import { AuthzSnapshotService } from '@whale-admin/server-authorization'
import { IamRoleDataRuleEntity } from './entities/iam-role-data-rule.entity'

export interface RoleDataRuleInput {
  resource: string
  action: string
  scope?: string
  cond?: string
}

@Injectable()
export class RoleDataRuleService {
  constructor(
    @InjectRepository(IamRoleDataRuleEntity)
    private readonly repository: Repository<IamRoleDataRuleEntity>,
    private readonly snapshot: AuthzSnapshotService,
  ) {}

  list(roleId: number): Promise<IamRoleDataRuleEntity[]> {
    return this.repository.find({ where: { roleId }, order: { id: 'ASC' } })
  }

  async replace(roleId: number, rules: RoleDataRuleInput[]): Promise<void> {
    await this.repository.manager.transaction(async (manager) => {
      await manager.delete(IamRoleDataRuleEntity, { roleId })
      if (rules.length) {
        await manager.insert(
          IamRoleDataRuleEntity,
          rules.map(rule => ({
            roleId,
            resource: rule.resource,
            action: rule.action,
            scope: rule.scope ?? 'all',
            cond: rule.cond ?? '',
          })),
        )
      }
    })
    await this.repository.manager.query('UPDATE iam_policy_version SET version = version + 1 WHERE id = 1')
    await this.snapshot.reload()
  }
}
