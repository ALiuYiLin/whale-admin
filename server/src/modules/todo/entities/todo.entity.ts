import { ApiProperty } from '@nestjs/swagger'
import { UserEntity } from '@whale-admin/server-access'

import { CommonEntity } from '@whale-admin/server-db-core'
import { Column, Entity, JoinColumn, ManyToOne, Relation } from 'typeorm'

@Entity('todo')
export class TodoEntity extends CommonEntity {
  @Column()
  @ApiProperty({ description: 'todo' })
  value: string

  @ApiProperty({ description: 'todo' })
  @Column({ default: false })
  status: boolean

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'user_id' })
  user: Relation<UserEntity>
}
