import { ApiProperty } from '@nestjs/swagger'

import { CommonEntity } from '@whale-admin/server-db-core'

import { Column, Entity } from 'typeorm'

@Entity({ name: 'sys_login_log' })
export class LoginLogEntity extends CommonEntity {
  @Column({ name: 'user_id', nullable: true })
  @ApiProperty({ description: '用户 ID' })
  userId: number

  @Column({ nullable: true })
  @ApiProperty({ description: 'IP' })
  ip: string

  @Column({ nullable: true })
  @ApiProperty({ description: '地址' })
  address: string

  @Column({ nullable: true })
  @ApiProperty({ description: '登录方式' })
  provider: string

  @Column({ length: 500, nullable: true })
  @ApiProperty({ description: '浏览器ua' })
  ua: string
}
