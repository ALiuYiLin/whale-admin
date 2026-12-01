import type { MiddlewareConsumer, NestModule } from '@nestjs/common'

import type { FastifyRequest } from 'fastify'
import { ClassSerializerInterceptor, Module, RequestMethod } from '@nestjs/common'

import { ConfigModule } from '@nestjs/config'
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core'
import { ThrottlerGuard } from '@nestjs/throttler'

import { JwtAuthGuard } from '@whale-admin/server-auth'

import { PermissionModule, RbacGuard } from '@whale-admin/server-rbac'
import { ClsModule } from 'nestjs-cls'
import { AllExceptionsFilter } from '~/common/filters/any-exception.filter'

import { IdempotenceInterceptor } from '~/common/interceptors/idempotence.interceptor'
import { TimeoutInterceptor } from '~/common/interceptors/timeout.interceptor'

import { TransformInterceptor } from '~/common/interceptors/transform.interceptor'
import { RequestIdMiddleware } from '~/common/middlewares/request-id.middleware'
import config from '~/config/index'
import { validateEnvironment } from '~/config/validation'
import { CoreModule } from '~/core/core.module'
import { DatabaseModule } from '~/core/database/database.module'

import { createAuthModule } from '~/modules/auth/auth.module'
import { HealthModule } from '~/modules/health/health.module'
import { permissionPortProviders } from '~/modules/system/permission/permission-port.providers'
import { SystemModule } from '~/modules/system/system.module'
import { TodoModule } from '~/modules/todo/todo.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      expandVariables: true,
      // 指定多个 env 文件时，第一个优先级最高
      envFilePath: ['.env.local', `.env.${process.env.NODE_ENV}`, '.env'],
      load: [...Object.values(config)],
      validate: validateEnvironment,
    }),
    // 启用 CLS 上下文
    ClsModule.forRoot({
      global: true,
      // https://github.com/Papooch/nestjs-cls/issues/92
      interceptor: {
        mount: true,
        setup: (cls, context) => {
          const req = context.switchToHttp().getRequest<FastifyRequest<{ Params: { id?: string } }>>()
          if (req.params?.id && req.body) {
            // 供自定义参数验证器(UniqueConstraint)使用
            cls.set('operateId', Number.parseInt(req.params.id))
          }
        },
      },
    }),
    CoreModule,
    DatabaseModule,

    createAuthModule(),
    PermissionModule.forRoot({ providers: permissionPortProviders }),
    SystemModule,
    HealthModule,

    // biz

    // end biz

    TodoModule,
  ],
  providers: [
    { provide: APP_FILTER, useClass: AllExceptionsFilter },

    { provide: APP_INTERCEPTOR, useClass: ClassSerializerInterceptor },
    { provide: APP_INTERCEPTOR, useClass: TransformInterceptor },
    { provide: APP_INTERCEPTOR, useFactory: () => new TimeoutInterceptor(15 * 1000) },
    { provide: APP_INTERCEPTOR, useClass: IdempotenceInterceptor },

    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RbacGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },

  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes({ path: '*path', method: RequestMethod.ALL })
  }
}
