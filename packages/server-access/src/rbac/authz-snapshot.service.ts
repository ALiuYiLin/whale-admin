import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common'

import { DataSource } from 'typeorm'

import { hasPermission } from './permission-matcher'

interface RoleRow {
  id: number
  value: string
  parent_id: number | null
  status: number
}

interface GrantRow {
  role: string
  code: string
}

interface DataRuleRow {
  role: string
  resource: string
  action: string
  scope: string
  cond: string
}

@Injectable()
export class AuthzSnapshotService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AuthzSnapshotService.name)
  private version = 0
  private roleParents = new Map<string, string[]>()
  private rolePermissions = new Map<string, Set<string>>()
  private dataRules = new Map<string, DataRuleRow[]>()
  private permissionCatalog = new Set<string>()

  constructor(private readonly dataSource: DataSource) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.reload()
  }

  async reload(): Promise<number> {
    const [roles, grants, dataRules, catalog, versionRow] = await Promise.all([
      this.dataSource.query<RoleRow[]>(
        'SELECT id, value, parent_id, status FROM sys_role',
      ),
      this.dataSource.query<GrantRow[]>(
        `SELECT r.value AS role, p.code AS code
           FROM iam_role_permission rp
           JOIN sys_role r ON r.id = rp.role_id
           JOIN iam_permission p ON p.id = rp.permission_id
          WHERE r.status = 1 AND p.status = 'active'`,
      ),
      this.dataSource.query<DataRuleRow[]>(
        `SELECT r.value AS role, dr.resource, dr.action, dr.scope, dr.cond
           FROM iam_role_data_rule dr
           JOIN sys_role r ON r.id = dr.role_id
          WHERE r.status = 1`,
      ),
      this.dataSource.query<Array<{ code: string }>>(
        'SELECT code FROM iam_permission WHERE status = \'active\'',
      ),
      this.dataSource.query<Array<{ version: string | number }>>(
        'SELECT version FROM iam_policy_version WHERE id = 1',
      ),
    ])

    const idToValue = new Map(roles.map(role => [role.id, role.value]))
    const parents = new Map<string, string[]>()
    const permissions = new Map<string, Set<string>>()
    const rules = new Map<string, DataRuleRow[]>()

    for (const role of roles) {
      if (role.status !== 1)
        continue
      const parent = role.parent_id ? idToValue.get(role.parent_id) : undefined
      parents.set(role.value, parent ? [parent] : [])
      permissions.set(role.value, new Set())
      rules.set(role.value, [])
    }

    for (const grant of grants) {
      permissions.get(grant.role)?.add(grant.code)
    }

    for (const rule of dataRules) {
      const list = rules.get(rule.role)
      if (list)
        list.push(rule)
    }

    this.roleParents = parents
    this.rolePermissions = permissions
    this.dataRules = rules
    this.permissionCatalog = new Set(catalog.map(permission => permission.code))
    this.version = Number(versionRow[0]?.version ?? 0)
    this.logger.log(`authz snapshot loaded: ${roles.length} roles, version ${this.version}`)
    return this.version
  }

  getVersion(): number {
    return this.version
  }

  can(roles: string[], code: string): boolean {
    return hasPermission(this.getPermissions(roles), code)
  }

  getPermissions(directRoles: string[]): string[] {
    const result = new Set<string>()
    const visited = new Set<string>()

    const visit = (role: string) => {
      if (visited.has(role))
        return
      visited.add(role)
      for (const code of this.rolePermissions.get(role) ?? [])
        result.add(code)
      for (const parent of this.roleParents.get(role) ?? [])
        visit(parent)
    }

    for (const role of directRoles)
      visit(role)

    return [...result]
  }

  getEffectivePermissions(directRoles: string[]): string[] {
    const grants = this.getPermissions(directRoles)
    return [...this.permissionCatalog].filter(code => !code.includes('*') && hasPermission(grants, code))
  }

  getDataRules(roles: string[]): DataRuleRow[] {
    const visited = new Set<string>()
    const result: DataRuleRow[] = []
    const visit = (role: string) => {
      if (visited.has(role))
        return
      visited.add(role)
      result.push(...(this.dataRules.get(role) ?? []))
      for (const parent of this.roleParents.get(role) ?? [])
        visit(parent)
    }
    for (const role of roles)
      visit(role)
    return result
  }
}
