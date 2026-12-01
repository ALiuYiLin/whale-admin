import { z } from 'zod'

const envSchema = z
  .object({
    NODE_ENV: z.string().optional(),
    APP_PORT: z.coerce.number().int().positive(),
    DB_HOST: z.string().min(1),
    DB_PORT: z.coerce.number().int().positive(),
    DB_USERNAME: z.string().min(1),
    DB_PASSWORD: z.string().optional().default(''),
    DB_DATABASE: z.string().min(1),
    REDIS_HOST: z.string().min(1),
    REDIS_PORT: z.coerce.number().int().positive(),
    REDIS_PASSWORD: z.string().optional().default(''),
    JWT_SECRET: z.string().min(32),
    AUTH_AUDIENCE: z.enum(['admin', 'client']).default('admin'),
    REFRESH_TOKEN_SECRET: z.string().min(32),
  })
  .passthrough()

/**
 * 启动时校验必需的环境变量，避免带着缺失/错误配置启动。
 * 只做校验，不改变 ConfigModule 传入的原始值。
 */
export function validateEnvironment(config: Record<string, unknown>): Record<string, unknown> {
  const result = envSchema.safeParse(config)
  if (!result.success) {
    const details = result.error.issues
      .map(issue => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('\n')
    throw new Error(`环境变量校验失败:\n${details}`)
  }
  return config
}
