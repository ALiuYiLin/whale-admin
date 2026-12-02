import { ApiProperty } from '@nestjs/swagger'
import { IsArray, IsIn, IsOptional, IsString } from 'class-validator'

export const DATA_SCOPES = ['all', 'dept', 'dept_subtree', 'self', 'custom'] as const

export class RoleDataRuleDto {
  @ApiProperty({ description: '资源' })
  @IsString()
  resource: string

  @ApiProperty({ description: '动作' })
  @IsString()
  action: string

  @ApiProperty({ description: '数据范围', enum: DATA_SCOPES })
  @IsIn(DATA_SCOPES)
  @IsOptional()
  scope?: (typeof DATA_SCOPES)[number]

  @ApiProperty({ description: '可选条件', required: false })
  @IsString()
  @IsOptional()
  cond?: string
}

export class RoleDataRulesDto {
  @ApiProperty({ type: [RoleDataRuleDto] })
  @IsArray()
  rules: RoleDataRuleDto[]
}
