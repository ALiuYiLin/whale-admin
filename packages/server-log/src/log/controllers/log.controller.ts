import { Controller, Get, Query } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'

import { definePermission, Perm } from '@whale-admin/server-contracts'
import { ApiResult } from '@whale-admin/server-common/decorators/api-result.decorator'
import { ApiSecurityAuth } from '@whale-admin/server-common/decorators/swagger.decorator'
import { Pagination } from '@whale-admin/server-common/pagination/pagination'

import { CaptchaLogEntity } from '../entities/captcha-log.entity'
import { LoginLogInfo } from '../models/log.model'
import { CaptchaLogService } from '../services/captcha-log.service'
import { LoginLogService } from '../services/login-log.service'
import { CaptchaLogQueryDto, LoginLogQueryDto } from '../dto/log.dto'

export const permissions = definePermission('system:log', {
  LogList: 'login:list',
  CaptchaList: 'captcha:list',
} as const)

@ApiSecurityAuth()
@ApiTags('System - 日志模块')
@Controller(['system/log', 'log'])
export class LogController {
  constructor(
    private loginLogService: LoginLogService,
    private captchaLogService: CaptchaLogService,
  ) {}

  @Get('login/list')
  @ApiOperation({ summary: '查询登录日志列表' })
  @ApiResult({ type: [LoginLogInfo], isPage: true })
  @Perm(permissions.LogList)
  async loginLogPage(
    @Query() dto: LoginLogQueryDto,
  ): Promise<Pagination<LoginLogInfo>> {
    return this.loginLogService.list(dto)
  }

  @Get('captcha/list')
  @ApiOperation({ summary: '查询验证码日志列表' })
  @ApiResult({ type: [CaptchaLogEntity], isPage: true })
  @Perm(permissions.CaptchaList)
  async captchaList(
    @Query() dto: CaptchaLogQueryDto,
  ): Promise<Pagination<CaptchaLogEntity>> {
    return this.captchaLogService.paginate(dto)
  }
}
