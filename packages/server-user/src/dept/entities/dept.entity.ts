import { ApiProperty } from '@nestjs/swagger'
import {
  Column,
  Entity,
  Tree,
  TreeChildren,
  TreeParent,
} from 'typeorm'

import { CompleteEntity } from '@whale-admin/server-db-core'

@Entity({ name: 'sys_dept' })
@Tree('materialized-path')
export class DeptEntity extends CompleteEntity {
  @Column()
  @ApiProperty({ description: '部门名称' })
  name: string

  @Column({ nullable: true, default: 0 })
  @ApiProperty({ description: '排序' })
  orderNo: number

  @TreeChildren({ cascade: true })
  children: DeptEntity[]

  @TreeParent({ onDelete: 'SET NULL' })
  parent?: DeptEntity
}
