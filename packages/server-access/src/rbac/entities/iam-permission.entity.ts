import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'

@Entity('iam_permission')
export class IamPermissionEntity {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ unique: true, length: 128 })
  code: string

  @Column({ length: 128, default: '' })
  resource: string

  @Column({ length: 64, default: '' })
  action: string

  @Column({ length: 100 })
  name: string

  @Column({ name: 'group_name', length: 64, default: '' })
  groupName: string

  @Column({ length: 16, default: 'admin' })
  audience: string

  @Column({ length: 16, default: 'active' })
  status: string

  @Column({ length: 32, default: 'system' })
  source: string

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date
}
