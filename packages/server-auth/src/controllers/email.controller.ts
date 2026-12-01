import { Inject, Body, Controller, Post, UseGuards } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { Throttle, ThrottlerGuard } from '@nestjs/throttler'

import { AUTH_MAIL_PORT, type AuthMailPort } from '../auth.ports'
import { Public } from '../decorators'
import { Ip } from '../decorators/http.decorator'
import { SendEmailCodeDto } from '../dto/captcha.dto'

@ApiTags('Auth - 认证模块')
@UseGuards(ThrottlerGuard)
@Controller('auth/email')
export class EmailController {
  constructor(
    @Inject(AUTH_MAIL_PORT)
    private readonly mailPort: AuthMailPort,
  ) {}

  @Post('send')
  @ApiOperation({ summary: '发送邮箱验证码' })
  @Public()
  @Throttle({ default: { limit: 2, ttl: 600000 } })
  async sendEmailCode(
    @Body() dto: SendEmailCodeDto,
    @Ip() ip: string,
  ): Promise<void> {
    await this.mailPort.checkLimit(dto.email, ip)
    const { code } = await this.mailPort.sendVerificationCode(dto.email)
    await this.mailPort.log(dto.email, code, ip)
  }
}
