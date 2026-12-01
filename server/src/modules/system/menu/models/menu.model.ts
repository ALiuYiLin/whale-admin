import { ApiProperty } from '@nestjs/swagger'

import { MenuEntity } from '~/modules/system/menu/entities/menu.entity'

export class MenuItemInfo extends MenuEntity {
  @ApiProperty({ type: [MenuItemInfo] })
  children: MenuItemInfo[]
}
