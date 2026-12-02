import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Put,
  Query,
} from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'

import { definePermission, Perm } from '@whale-admin/server-contracts'
import { ApiResult } from '@whale-admin/server-common/decorators/api-result.decorator'
import { IdParam } from '@whale-admin/server-common/decorators/id-param.decorator'
import { ApiSecurityAuth } from '@whale-admin/server-common/decorators/swagger.decorator'
import { UpdaterPipe } from '@whale-admin/server-common/pipes/updater.pipe'

import { RoleEntity } from '../entities/role.entity'
import { RoleInfo } from '../models/role.model'
import { RoleService } from '../services/role.service'
import { RoleDto, RoleQueryDto, RoleUpdateDto } from '../dto/role.dto'
import { RoleDataRulesDto } from '../dto/role-data-rule.dto'
import { RoleDataRuleService } from '../../role-data-rule.service'

export const permissions = definePermission('system:role', {
  LIST: 'list',
  CREATE: 'create',
  READ: 'read',
  UPDATE: 'update',
  DELETE: 'delete',
} as const)

@ApiTags('System - 角色模块')
@ApiSecurityAuth()
@Controller(['system/roles', 'rbac/roles'])
export class RoleController {
  constructor(
    private roleService: RoleService,
    private roleDataRuleService: RoleDataRuleService,
  ) {}

  @Get()
  @ApiOperation({ summary: '获取角色列表' })
  @ApiResult({ type: [RoleEntity], isPage: true })
  @Perm(permissions.LIST)
  async list(@Query() dto: RoleQueryDto) {
    return this.roleService.list(dto)
  }

  @Get(':id')
  @ApiOperation({ summary: '获取角色信息' })
  @ApiResult({ type: RoleInfo })
  @Perm(permissions.READ)
  async info(@IdParam() id: number) {
    return this.roleService.info(id)
  }

  @Post()
  @ApiOperation({ summary: '新增角色' })
  @Perm(permissions.CREATE)
  async create(@Body() dto: RoleDto): Promise<void> {
    await this.roleService.create(dto)
  }

  @Get(':id/data-rules')
  @ApiOperation({ summary: '获取角色数据规则' })
  @Perm(permissions.READ)
  async dataRules(@IdParam() id: number) {
    return this.roleDataRuleService.list(id)
  }

  @Put(':id/data-rules')
  @ApiOperation({ summary: '替换角色数据规则' })
  @Perm(permissions.UPDATE)
  async updateDataRules(@IdParam() id: number, @Body() dto: RoleDataRulesDto): Promise<void> {
    await this.roleDataRuleService.replace(id, dto.rules)
  }

  @Put(':id')
  @ApiOperation({ summary: '更新角色' })
  @Perm(permissions.UPDATE)
  async update(@IdParam() id: number, @Body(UpdaterPipe) dto: RoleUpdateDto): Promise<void> {
    await this.roleService.update(id, dto)
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除角色' })
  @Perm(permissions.DELETE)
  async delete(@IdParam() id: number): Promise<void> {
    if (await this.roleService.checkUserByRoleId(id))
      throw new BadRequestException('该角色存在关联用户，无法删除')

    await this.roleService.delete(id)
  }
}
