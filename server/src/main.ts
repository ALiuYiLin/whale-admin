import type { ConfigKeyPaths } from '~/config/index'
import {
  HttpStatus,
  Logger,
  UnprocessableEntityException,
  ValidationPipe,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

import { NestFastifyApplication } from '@nestjs/platform-fastify'

import { createAuthExtension } from '@whale-admin/server-auth'
import { isDev } from '@whale-admin/server-common/env'

import { createWhaleApp } from '@whale-admin/server-core'
import { DictExtension } from '@whale-admin/server-dict'
import { LogExtension } from '@whale-admin/server-log'
import { RbacExtension } from '@whale-admin/server-rbac'
import { TodoExtension } from '@whale-admin/server-todo'
import { useContainer } from 'class-validator'
import { AppModule } from '~/app.module'
import { fastifyApp } from '~/common/adapters/fastify.adapter'
import { LoggingInterceptor } from '~/common/interceptors/logging.interceptor'
import { LoggerService } from '~/core/logger/logger.service'
import { authExtensionOptions } from '~/modules/access/auth/auth.extension-options'
import { setupSwagger } from '~/setup-swagger'

declare const module: any

async function bootstrap() {
  const whale = createWhaleApp({
    baseModule: AppModule,
    adapter: fastifyApp,
    nestOptions: {
      bufferLogs: true,
      snapshot: true,
    },
  })

  whale.use(RbacExtension)
  whale.use(LogExtension)
  whale.use(DictExtension)
  whale.use(createAuthExtension(authExtensionOptions))
  whale.use(TodoExtension)

  const app = await whale.create<NestFastifyApplication>()

  const configService = app.get(ConfigService<ConfigKeyPaths>)
  const { port, globalPrefix } = configService.get('app', { infer: true })

  // FC Web 函数会注入 PORT，本地仍使用 APP_PORT
  const listenPort = Number(process.env.PORT) || port

  // class-validator 的 DTO 类中注入 nest 容器的依赖 (用于自定义验证器)
  useContainer(app.select(AppModule), { fallbackOnErrors: true })

  app.enableCors({
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  })

  app.setGlobalPrefix(globalPrefix)
  !isDev && app.enableShutdownHooks()

  if (isDev)
    app.useGlobalInterceptors(new LoggingInterceptor())

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      transformOptions: { enableImplicitConversion: true },
      errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
      stopAtFirstError: true,
      exceptionFactory: errors =>
        new UnprocessableEntityException(
          errors.map((e) => {
            const rule = Object.keys(e.constraints!)[0]
            return e.constraints![rule]
          })[0],
        ),
    }),
  )

  const printSwaggerLog = setupSwagger(app, configService)

  await app.listen(listenPort, '0.0.0.0', async () => {
    app.useLogger(app.get(LoggerService))
    const url = await app.getUrl()
    const { pid } = process

    printSwaggerLog?.()
    new Logger('NestApplication').log(`[P${pid}] Server running on ${url}`)
  })

  if (module.hot) {
    module.hot.accept()
    module.hot.dispose(() => app.close())
  }
}

bootstrap().catch((err) => {
  console.error(err)
  process.exit(1)
})
