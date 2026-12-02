import { ApiProperty, PartialType } from '@nestjs/swagger'
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator'

import { OperatorDto } from '@whale-admin/server-common/dto/operator.dto'

/** 菜单类型：0 目录、1 菜单 */
enum MenuType {
  MENU_GROUP = 0,
  MENU = 1,
}

export class MenuDto extends OperatorDto {
  @ApiProperty({
    description: `
菜单类型:
- 0: 目录
- 1: 菜单
    `,
    enum: MenuType,
  })
  @IsIn([0, 1])
  type: MenuType

  @ApiProperty({ description: '父级菜单' })
  @IsOptional()
  parentId: number

  @ApiProperty({ description: '菜单名称' })
  @IsString()
  @MinLength(2)
  name: string

  @ApiProperty({ description: '排序' })
  @IsInt()
  @Min(0)
  orderNo: number

  @ApiProperty({ description: '前端路由地址' })
  @IsString()
  path: string

  @ApiProperty({ description: '是否外链', default: false })
  @IsBoolean()
  isExt: boolean

  @ApiProperty({ description: '外链打开方式', default: 1 })
  @ValidateIf((o: MenuDto) => o.isExt)
  @IsIn([1, 2])
  extOpenMode: number

  @ApiProperty({ description: '菜单是否显示', default: 1 })
  @IsIn([0, 1])
  show: number

  @ApiProperty({ description: '设置当前路由高亮的菜单项，一般用于详情页' })
  @ValidateIf((o: MenuDto) => o.show === 0)
  @IsString()
  @IsOptional()
  activeMenu?: string

  @ApiProperty({ description: '是否开启页面缓存', default: 1 })
  @ValidateIf((o: MenuDto) => o.type === MenuType.MENU)
  @IsIn([0, 1])
  keepAlive: number

  @ApiProperty({ description: '状态', default: 1 })
  @IsIn([0, 1])
  status: number

  @ApiProperty({ description: '菜单图标' })
  @IsOptional()
  @IsString()
  icon?: string

  @ApiProperty({ description: '菜单路由路径或外链' })
  @IsString()
  @IsOptional()
  component?: string
}

export class MenuUpdateDto extends PartialType(MenuDto) {}

export class MenuQueryDto extends PartialType(MenuDto) {}
