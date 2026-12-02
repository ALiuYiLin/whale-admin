import { ApiProperty } from '@nestjs/swagger'

import { RoleEntity } from '../entities/role.entity'

export class RoleInfo extends RoleEntity {
  @ApiProperty({ type: [String], description: '资源权限码' })
  permissionCodes: string[]
}
