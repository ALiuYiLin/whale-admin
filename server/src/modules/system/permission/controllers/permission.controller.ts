import { Controller, Get } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'

import { ApiResult } from '~/common/decorators/api-result.decorator'
import { ApiSecurityAuth } from '~/common/decorators/swagger.decorator'
import { Perm } from '~/modules/auth/decorators/permission.decorator'
import { IamPermissionEntity } from '~/modules/system/permission/entities/iam-permission.entity'
import { PermissionService } from '~/modules/system/permission/services/permission.service'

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
