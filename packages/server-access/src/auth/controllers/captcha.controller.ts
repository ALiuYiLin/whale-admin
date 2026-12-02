import { randomUUID } from 'node:crypto'

import { Controller, Get, Query } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import Redis from 'ioredis'
import * as svgCaptcha from 'svg-captcha'

import { InjectRedis } from '@whale-admin/server-common/decorators/inject-redis.decorator'

import { captchaImgKey } from '../auth.ports'
import { Public } from '../decorators'
import { ApiResult } from '../decorators/http.decorator'
import { ImageCaptchaDto } from '../dto/captcha.dto'
import { ImageCaptcha } from '../models/auth.model'

@ApiTags('Captcha - 验证码模块')
@Controller('auth/captcha')
export class CaptchaController {
  constructor(
    @InjectRedis()
    private readonly cache: Redis,
  ) {}

  @Get('img')
  @ApiOperation({ summary: '获取登录图片验证码' })
  @ApiResult({ type: ImageCaptcha })
  @Public()
  async captchaByImg(@Query() dto: ImageCaptchaDto): Promise<ImageCaptcha> {
    const svg = svgCaptcha.create({
      size: 4,
      color: true,
      noise: 4,
      width: dto.width || 100,
      height: dto.height || 50,
      charPreset: '1234567890',
    })

    const result = {
      img: `data:image/svg+xml;base64,${Buffer.from(svg.data).toString('base64')}`,
      id: randomUUID(),
    }

    await this.cache.set(captchaImgKey(result.id), svg.text, 'EX', 60 * 5)
    return result
  }
}
