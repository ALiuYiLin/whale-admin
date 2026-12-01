import { Inject, Body, Controller, Headers, Post } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'

import { AuthService } from '../auth.service'
import { AUTH_ACCOUNT_PORT, type AuthAccountPort } from '../auth.ports'
import { Public } from '../decorators'
import { ApiResult, Ip } from '../decorators/http.decorator'
import { LoginDto, RegisterDto } from '../dto/auth.dto'
import { LoginToken } from '../models/auth.model'
import { CaptchaService } from '../captcha.service'

@ApiTags('Auth - 认证模块')
@Public()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    @Inject(AUTH_ACCOUNT_PORT)
    private readonly accountPort: AuthAccountPort,
    private readonly captchaService: CaptchaService,
  ) {}

  @Post('login')
  @ApiOperation({ summary: '登录' })
  @ApiResult({ type: LoginToken })
  async login(@Body() dto: LoginDto, @Ip() ip: string, @Headers('user-agent') ua: string): Promise<LoginToken> {
    await this.captchaService.checkImgCaptcha(dto.captchaId, dto.verifyCode)
    const token = await this.authService.login(dto.username, dto.password, ip, ua)
    return { token }
  }

  @Post('register')
  @ApiOperation({ summary: '注册' })
  async register(@Body() dto: RegisterDto): Promise<void> {
    await this.accountPort.register(dto)
  }
}
