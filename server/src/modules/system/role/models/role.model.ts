import { ApiProperty } from '@nestjs/swagger'

import { RoleEntity } from '~/modules/system/role/entities/role.entity'

export class RoleInfo extends RoleEntity {
  @ApiProperty({ type: [Number] })
  menuIds: number[]
}
