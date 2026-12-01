import { Controller, Get } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'

import { ApiResult, ApiSecurityAuth, Perm } from '@whale-admin/server-auth'

import { IamPermissionEntity } from '../entities/iam-permission.entity'
import { PermissionService } from '../permission.service'

@ApiTags('System - 权限模块')
@ApiSecurityAuth()
@Controller('system/permissions')
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Get()
  @ApiOperation({ summary: '获取 IAM 权限列表' })
  @ApiResult({ type: [IamPermissionEntity] })
  @Perm('system:role:list')
  async list(): Promise<IamPermissionEntity[]> {
    return this.permissionService.listPermissions()
  }
}
