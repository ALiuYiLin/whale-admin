import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'

@Entity('iam_permission')
export class IamPermissionEntity {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ unique: true, length: 128 })
  code: string

  @Column({ length: 100 })
  name: string

  @Column({ length: 255, default: '' })
  description: string

  @Column({ length: 16, default: 'active' })
  status: string

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date
}
