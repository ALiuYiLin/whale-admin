import { Column, Entity } from 'typeorm'

import { CommonEntity } from '~/core/database/entities/base.entity'

@Entity('iam_permission')
export class IamPermissionEntity extends CommonEntity {
  @Column({ unique: true, length: 128 })
  code: string

  @Column({ length: 100 })
  name: string

  @Column({ name: 'group_name', length: 64, default: '' })
  groupName: string

  @Column({ length: 16, default: 'admin' })
  audience: string

  @Column({ length: 32, default: 'system' })
  source: string
}
