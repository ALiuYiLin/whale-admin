import { Entity, PrimaryColumn } from 'typeorm'

@Entity('iam_role_permission')
export class IamRolePermissionEntity {
  @PrimaryColumn({ name: 'role_id' })
  roleId: number

  @PrimaryColumn({ name: 'permission_id' })
  permissionId: number
}
