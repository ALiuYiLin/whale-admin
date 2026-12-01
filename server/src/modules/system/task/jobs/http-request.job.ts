import { HttpService } from '@nestjs/axios'
import { BadRequestException, Injectable } from '@nestjs/common'

import { LoggerService } from '~/core/logger/logger.service'

import { Mission } from '~/modules/system/task/mission.decorator'

/**
 * Api接口请求类型任务
 */
@Injectable()
@Mission()
export class HttpRequestJob {
  constructor(
    private readonly httpService: HttpService,
    private readonly logger: LoggerService,
  ) {}

  /**
   * 发起请求
   * @param config {AxiosRequestConfig}
   */
  async handle(config: unknown): Promise<void> {
    if (config) {
      const result = await this.httpService.request(config)
      this.logger.log(result, HttpRequestJob.name)
    }
    else {
      throw new BadRequestException('Http request job param is empty')
    }
  }
}
