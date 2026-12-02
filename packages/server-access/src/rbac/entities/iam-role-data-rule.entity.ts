import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'

@Entity('iam_role_data_rule')
export class IamRoleDataRuleEntity {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ name: 'role_id' })
  roleId: number

  @Column({ length: 128 })
  resource: string

  @Column({ length: 64 })
  action: string

  @Column({ length: 32, default: 'all' })
  scope: string

  @Column({ length: 512, default: '' })
  cond: string

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date
}
