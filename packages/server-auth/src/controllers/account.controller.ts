import { Inject, Body, Controller, Get, Post, Put, Req } from '@nestjs/common'
import { ApiExtraModels, ApiOperation, ApiTags } from '@nestjs/swagger'

import { AuthService } from '../auth.service'
import { AUTH_ACCOUNT_PORT, type AuthAccountPort } from '../auth.ports'
import { AllowAnon, AuthUser } from '../decorators'
import { ApiResult, ApiSecurityAuth } from '../decorators/http.decorator'
import { AccountInfo, AccountMenus, AccountUpdateDto, PasswordUpdateDto } from '../dto/account.dto'
import type { AuthUserInfo } from '../types'

@ApiTags('Account - 账户模块')
@ApiSecurityAuth()
@ApiExtraModels(AccountInfo)
@Controller('account')
export class AccountController {
  constructor(
    private readonly authService: AuthService,
    @Inject(AUTH_ACCOUNT_PORT)
    private readonly accountPort: AuthAccountPort,
  ) {}

  @Get('profile')
  @ApiOperation({ summary: '获取账户资料' })
  @ApiResult({ type: AccountInfo })
  @AllowAnon()
  async profile(@AuthUser() user: AuthUserInfo): Promise<AccountInfo> {
    return this.accountPort.getAccountInfo(user.uid)
  }

  @Get('logout')
  @ApiOperation({ summary: '账户登出' })
  @AllowAnon()
  async logout(@AuthUser() user: AuthUserInfo, @Req() req: any): Promise<void> {
    await this.authService.clearLoginStatus(user, req.accessToken)
  }

  @Get('menus')
  @ApiOperation({ summary: '获取菜单列表' })
  @ApiResult({ type: [AccountMenus] })
  @AllowAnon()
  async menu(@AuthUser() user: AuthUserInfo) {
    return this.authService.getMenus(user.uid)
  }

  @Get('permissions')
  @ApiOperation({ summary: '获取权限列表' })
  @ApiResult({ type: [String] })
  @AllowAnon()
  async permissions(@AuthUser() user: AuthUserInfo): Promise<string[]> {
    return this.authService.getPermissions(user.uid)
  }

  @Put('update')
  @ApiOperation({ summary: '更改账户资料' })
  @AllowAnon()
  async update(
    @AuthUser() user: AuthUserInfo,
    @Body() dto: AccountUpdateDto,
  ): Promise<void> {
    await this.accountPort.updateAccountInfo(user.uid, dto)
  }

  @Post('password')
  @ApiOperation({ summary: '更改账户密码' })
  @AllowAnon()
  async password(
    @AuthUser() user: AuthUserInfo,
    @Body() dto: PasswordUpdateDto,
  ): Promise<void> {
    await this.accountPort.updatePassword(user.uid, dto)
  }
}
