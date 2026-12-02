import type { RedisKeys } from '@whale-admin/server-common/constants/cache.constant'

type Prefix = 'm-shop'
const prefix = 'm-shop'

export function getRedisKey<T extends string = RedisKeys | '*'>(key: T, ...concatKeys: string[]): `${Prefix}:${T}${string | ''}` {
  return `${prefix}:${key}${
    concatKeys && concatKeys.length ? `:${concatKeys.join('_')}` : ''
  }`
}
