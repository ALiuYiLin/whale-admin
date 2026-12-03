import { Body, Controller, Headers, Post } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'

import { RegisterDto, UserService } from '@whale-admin/server-user'
import { AuthService } from '../services/auth.service'
import { CaptchaService } from '../services/captcha.service'
import { Public } from '../decorators'
import { ApiResult, Ip } from '../decorators/http.decorator'
import { LoginDto } from '../dto/auth.dto'
import { LoginToken } from '../models/auth.model'

@ApiTags('Auth - 认证模块')
@Public()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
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
    await this.userService.register(dto)
  }
}
