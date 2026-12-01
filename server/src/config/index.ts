import { AppConfig, appRegToken, IAppConfig } from '~/config/app.config'
import { DatabaseConfig, dbRegToken, IDatabaseConfig } from '~/config/database.config'
import { IMailerConfig, MailerConfig, mailerRegToken } from '~/config/mailer.config'
import { IRedisConfig, RedisConfig, redisRegToken } from '~/config/redis.config'
import { ISecurityConfig, SecurityConfig, securityRegToken } from '~/config/security.config'
import { ISwaggerConfig, SwaggerConfig, swaggerRegToken } from '~/config/swagger.config'

export * from '~/config/app.config'
export * from '~/config/database.config'
export * from '~/config/mailer.config'
export * from '~/config/redis.config'
export * from '~/config/security.config'
export * from '~/config/swagger.config'

export interface AllConfigType {
  [appRegToken]: IAppConfig
  [dbRegToken]: IDatabaseConfig
  [mailerRegToken]: IMailerConfig
  [redisRegToken]: IRedisConfig
  [securityRegToken]: ISecurityConfig
  [swaggerRegToken]: ISwaggerConfig
}

export type ConfigKeyPaths = RecordNamePaths<AllConfigType>

export default {
  AppConfig,
  DatabaseConfig,
  MailerConfig,
  RedisConfig,
  SecurityConfig,
  SwaggerConfig,
}
