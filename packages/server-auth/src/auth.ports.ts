import type { AuthAudience } from './types'

export interface AuthUserRecord {
  id: number
  password?: string
  psalt?: string
  status?: number
}

export interface AuthUserPort {
  findByUsername: (username: string) => Promise<AuthUserRecord | null>
  findById: (uid: number) => Promise<AuthUserRecord | null>
  forceUpdatePassword: (uid: number, password: string) => Promise<void>
  forbidden: (uid: number, accessToken?: string) => Promise<void>
}

export interface AuthRolePort {
  getRoleIdsByUser: (uid: number) => Promise<number[]>
  getRoleValues: (ids: number[]) => Promise<string[]>
}

export interface AuthMenuPort {
  getMenus: (uid: number) => Promise<any>
  getPermissions: (uid: number, audience?: string) => Promise<string[]>
}

export interface AuthLoginLogPort {
  create: (uid: number, ip: string, ua: string) => Promise<void>
}

export interface AuthCaptchaLogPort {
  create: (account: string, code: string, provider: 'sms' | 'email', uid?: number) => Promise<void>
}

export interface AuthCachePort {
  get: (key: string) => Promise<string | null>
  set: (key: string, value: string, ttl?: number) => Promise<any>
  del: (key: string) => Promise<any>
}

export interface AuthAccessTokenRecord {
  id: string
  value: string
  expiredAt: Date
  userId: number
  refreshToken?: AuthRefreshTokenRecord | null
}

export interface AuthRefreshTokenRecord {
  value: string
  expiredAt: Date
}

export interface AuthTokenStorePort {
  createAccessToken: (value: string, uid: number, expiredAt: Date) => Promise<AuthAccessTokenRecord>
  createRefreshToken: (value: string, expiredAt: Date, accessTokenId: string) => Promise<AuthRefreshTokenRecord>
  findAccessToken: (value: string, withRefresh?: boolean) => Promise<AuthAccessTokenRecord | null>
  existsAccessToken: (value: string) => Promise<boolean>
  removeAccessToken: (value: string) => Promise<void>
  findRefreshToken: (value: string) => Promise<{ accessToken: AuthAccessTokenRecord } | null>
  removeRefreshToken: (value: string) => Promise<void>
}

export interface AuthAccountPort {
  register: (dto: any) => Promise<void>
  getAccountInfo: (uid: number) => Promise<any>
  updateAccountInfo: (uid: number, dto: any) => Promise<void>
  updatePassword: (uid: number, dto: any) => Promise<void>
}

export interface AuthMailPort {
  checkLimit: (to: string, ip: string) => Promise<void>
  sendVerificationCode: (to: string) => Promise<{ code: string }>
  log: (to: string, code: string, ip: string) => Promise<void>
}

export interface AuthSecurityOptions {
  refreshSecret: string
  jwtExpire: number
  refreshExpire: number
  audience: AuthAudience
  multiDeviceLogin: boolean
}

export const AUTH_USER_PORT = Symbol('WHALE_AUTH_USER_PORT')
export const AUTH_ROLE_PORT = Symbol('WHALE_AUTH_ROLE_PORT')
export const AUTH_MENU_PORT = Symbol('WHALE_AUTH_MENU_PORT')
export const AUTH_LOGIN_LOG_PORT = Symbol('WHALE_AUTH_LOGIN_LOG_PORT')
export const AUTH_CAPTCHA_LOG_PORT = Symbol('WHALE_AUTH_CAPTCHA_LOG_PORT')
export const AUTH_CACHE_PORT = Symbol('WHALE_AUTH_CACHE_PORT')
export const AUTH_TOKEN_STORE_PORT = Symbol('WHALE_AUTH_TOKEN_STORE_PORT')

export const AUTH_ACCOUNT_PORT = Symbol('WHALE_AUTH_ACCOUNT_PORT')

export const AUTH_MAIL_PORT = Symbol('WHALE_AUTH_MAIL_PORT')
export const AUTH_SECURITY_OPTIONS = Symbol('WHALE_AUTH_SECURITY_OPTIONS')

export const AUTH_TOKEN_PREFIX = 'auth:token:'
export const AUTH_PERMISSION_PREFIX = 'auth:permission:'
export const AUTH_PASSWORD_VERSION_PREFIX = 'auth:passwordVersion:'
export const AUTH_TOKEN_BLACKLIST_PREFIX = 'token:blacklist:'
export const CAPTCHA_IMG_PREFIX = 'captcha:img:'
export const ONLINE_USER_PREFIX = 'online:user:'

export const authTokenKey = (uid: number | string) => `${AUTH_TOKEN_PREFIX}${String(uid)}`
export const authPermissionKey = (uid: number | string) => `${AUTH_PERMISSION_PREFIX}${String(uid)}`
export const authPasswordVersionKey = (uid: number | string) => `${AUTH_PASSWORD_VERSION_PREFIX}${String(uid)}`
export const authTokenBlacklistKey = (token: string) => `${AUTH_TOKEN_BLACKLIST_PREFIX}${String(token)}`
export const captchaImgKey = (id: string | number) => `${CAPTCHA_IMG_PREFIX}${String(id)}`
export const onlineUserKey = (tokenId: string) => `${ONLINE_USER_PREFIX}${String(tokenId)}`
