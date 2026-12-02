import { Controller, Get } from '@nestjs/common'
import { ApiOkResponse, ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger'

import { Perm } from '@whale-admin/server-contracts'

import { IamPermissionEntity } from '../entities/iam-permission.entity'
import { PermissionService } from '../permission.service'

@ApiTags('System - 权限模块')
@ApiSecurity('auth')
@Controller(['system/permissions', 'rbac/permissions'])
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Get()
  @ApiOperation({ summary: '获取 IAM 权限列表' })
  @ApiOkResponse({ type: [IamPermissionEntity] })
  @Perm('system:role:list')
  async list(): Promise<IamPermissionEntity[]> {
    return this.permissionService.listPermissions()
  }
}
