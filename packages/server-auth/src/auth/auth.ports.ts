import type { AuthAudience } from './types'

export interface AuthSecurityOptions {
  jwtSecret: string
  refreshSecret: string
  jwtExpire: number
  refreshExpire: number
  audience: AuthAudience
  multiDeviceLogin: boolean
}

export const AUTH_SECURITY_OPTIONS = Symbol('WHALE_AUTH_SECURITY_OPTIONS')
export const AUTH_ROUTE_WHITELIST = Symbol('WHALE_AUTH_ROUTE_WHITELIST')

export const AUTH_TOKEN_PREFIX = 'auth:token:'
export const AUTH_PASSWORD_VERSION_PREFIX = 'auth:passwordVersion:'
export const AUTH_TOKEN_BLACKLIST_PREFIX = 'token:blacklist:'
export const CAPTCHA_IMG_PREFIX = 'captcha:img:'
export const ONLINE_USER_PREFIX = 'online:user:'

export const authTokenKey = (uid: number | string) => `${AUTH_TOKEN_PREFIX}${String(uid)}`
export const authPasswordVersionKey = (uid: number | string) => `${AUTH_PASSWORD_VERSION_PREFIX}${String(uid)}`
export const authTokenBlacklistKey = (token: string) => `${AUTH_TOKEN_BLACKLIST_PREFIX}${String(token)}`
export const captchaImgKey = (id: string | number) => `${CAPTCHA_IMG_PREFIX}${String(id)}`
export const onlineUserKey = (tokenId: string) => `${ONLINE_USER_PREFIX}${String(tokenId)}`
