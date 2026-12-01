import { Body, Controller, Headers, Post } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'

import { AuthService, CaptchaService } from '@whale-admin/server-auth'
import { ApiResult } from '~/common/decorators/api-result.decorator'

import { Ip } from '~/common/decorators/http.decorator'

import { Public } from '~/modules/auth/decorators/public.decorator'
import { LoginToken } from '~/modules/auth/models/auth.model'
import { UserService } from '~/modules/user/services/user.service'
import { LoginDto, RegisterDto } from '../dto/auth.dto'

@ApiTags('Auth - 认证模块')
@Public()
@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private userService: UserService,
    private captchaService: CaptchaService,
  ) {}

  @Post('login')
  @ApiOperation({ summary: '登录' })
  @ApiResult({ type: LoginToken })
  async login(@Body() dto: LoginDto, @Ip()ip: string, @Headers('user-agent')ua: string): Promise<LoginToken> {
    await this.captchaService.checkImgCaptcha(dto.captchaId, dto.verifyCode)
    const token = await this.authService.login(
      dto.username,
      dto.password,
      ip,
      ua,
    )
    return { token }
  }

  @Post('register')
  @ApiOperation({ summary: '注册' })
  async register(@Body() dto: RegisterDto): Promise<void> {
    await this.userService.register(dto)
  }
}
