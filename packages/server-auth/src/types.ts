export type AuthAudience = 'admin' | 'client'

export interface AuthUserInfo {
  uid: number
  pv?: number
  roles?: string[]
  aud?: AuthAudience
  exp?: number
  iat?: number
}

export interface AuthStrategyOptions {
  secret: string
  audience: AuthAudience
}

export const AUTH_STRATEGY_OPTIONS = Symbol('WHALE_AUTH_STRATEGY_OPTIONS')

export interface AuthPrincipalReader {
  findActiveUser(uid: number): Promise<{ id: number } | null>
  getRoles(uid: number, audience: AuthAudience): Promise<string[]>
}

export const AUTH_PRINCIPAL_READER = Symbol('WHALE_AUTH_PRINCIPAL_READER')

export interface AuthGuardRuntime {
  audience: AuthAudience
  whiteList: string[]
  multiDeviceLogin: boolean
  checkDemoMode?: (method: string, url: string) => void
  isTokenBlacklisted(token: string | null): Promise<boolean>
  checkAccessToken(token: string): Promise<boolean>
  hasIssuedAccessToken(token: string): Promise<boolean>
  getPasswordVersion(uid: number): Promise<string>
  getTokenByUid(uid: number): Promise<string>
}

export const AUTH_GUARD_RUNTIME = Symbol('WHALE_AUTH_GUARD_RUNTIME')

export interface AuthErrorFactory {
  invalidLogin: () => Error
  loggedInElsewhere: () => Error
  userNotFound: () => Error
  invalidUsernamePassword: () => Error
  invalidVerificationCode: () => Error
}

export const AUTH_ERROR_FACTORY = Symbol('WHALE_AUTH_ERROR_FACTORY')
