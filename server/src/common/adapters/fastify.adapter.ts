import { FastifyAdapter } from '@nestjs/platform-fastify'

/**
 * Serverless（FC Web 函数）只保留最小 HTTP 适配器：
 * 不注册静态资源、Cookie、multipart 等依赖本地磁盘/常驻连接的插件。
 */
const app: FastifyAdapter = new FastifyAdapter({
  trustProxy: true,
  logger: false,
})

export { app as fastifyApp }
