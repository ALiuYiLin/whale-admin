import { ApiProperty } from '@nestjs/swagger'

import { RoleEntity } from '~/modules/system/role/entities/role.entity'

export class RoleInfo extends RoleEntity {
  @ApiProperty({ type: [Number] })
  menuIds: number[]

  @ApiProperty({ type: [Number] })
  permissionIds: number[]

  @ApiProperty({ type: [Number], description: '扩展权限编号（非菜单来源）' })
  extraPermissionIds: number[]
}
