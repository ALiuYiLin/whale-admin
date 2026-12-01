import 'reflect-metadata'

import type { DynamicModule, INestApplication, NestApplicationOptions } from '@nestjs/common'
import { Global, Module } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { WHALE_EXTENSIONS } from '@whale-admin/server-contracts'
import type { WhaleExtension } from '@whale-admin/server-contracts'

@Global()
@Module({})
class ExtensionRegistryModule {}

@Module({})
class ExtensionHostModule {}

export interface WhaleAppOptions {
  /** 现有 Nest 根模块，通常是 apps/admin-api 的 AppModule */
  baseModule: any
  /** FastifyAdapter；不传则使用 Nest 默认平台 */
  adapter?: any
  nestOptions?: NestApplicationOptions
  extensions?: WhaleExtension[]
}

/**
 * 启动期组合器。
 *
 * 注意：Nest 的模块图必须在 NestFactory.create 之前确定，
 * 所以 app.use() 只能在 create() 之前调用。
 */
export class WhaleApplication {
  private readonly extensions: WhaleExtension[]
  private readonly middlewares: any[] = []

  constructor(private readonly options: WhaleAppOptions) {
    this.extensions = [...(options.extensions ?? [])]
  }

  use(extension: WhaleExtension): this {
    if (this.extensions.some(item => item.name === extension.name))
      throw new Error(`Extension "${extension.name}" has already been registered.`)

    this.extensions.push(extension)
    return this
  }

  useMiddleWares(...middlewares: any[]): this {
    this.middlewares.push(...middlewares)
    return this
  }

  async create<T extends INestApplication = INestApplication>(): Promise<T> {
    const extensionNames = new Set(this.extensions.map(item => item.name))
    for (const extension of this.extensions) {
      for (const dependency of extension.requires ?? []) {
        if (!extensionNames.has(dependency))
          throw new Error(`Extension "${extension.name}" requires "${dependency}".`)
      }
    }

    const registryModule: DynamicModule = {
      module: ExtensionRegistryModule,
      providers: [
        {
          provide: WHALE_EXTENSIONS,
          useValue: this.extensions,
        },
      ],
      exports: [WHALE_EXTENSIONS],
    }

    const rootModule: DynamicModule = {
      module: ExtensionHostModule,
      imports: [
        registryModule,
        this.options.baseModule,
        ...this.extensions.map(item => item.module),
      ],
    }

    const app = await NestFactory.create<T>(
      rootModule as any,
      this.options.adapter,
      this.options.nestOptions,
    )

    for (const middleware of this.middlewares)
      app.use(middleware)

    return app
  }
}

export function createWhaleApp(options: WhaleAppOptions): WhaleApplication {
  return new WhaleApplication(options)
}

export { WHALE_EXTENSIONS }
export type { WhaleExtension } from '@whale-admin/server-contracts'
