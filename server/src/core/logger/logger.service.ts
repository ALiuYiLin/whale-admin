import { ConsoleLogger, ConsoleLoggerOptions, Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

import { ConfigKeyPaths } from '~/config/index'

export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug',
  VERBOSE = 'verbose',
}

/**
 * Serverless 环境直接输出到 stdout（由 SLS 采集），不再写本地日志文件。
 */
@Injectable()
export class LoggerService extends ConsoleLogger {
  constructor(
    context: string,
    options: ConsoleLoggerOptions,
    private readonly configService: ConfigService<ConfigKeyPaths>,
  ) {
    super(context, options)
  }

  protected get level(): LogLevel {
    return this.configService.get('app.logger.level', { infer: true }) as LogLevel
  }
}
