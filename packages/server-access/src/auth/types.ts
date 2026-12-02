import type { AccessAudience } from '@whale-admin/server-contracts'

export type AuthAudience = AccessAudience

export type { AuthUserInfo } from '@whale-admin/server-contracts'

export interface AuthStrategyOptions {
  secret: string
  audience: AuthAudience
}

export const AUTH_STRATEGY_OPTIONS = Symbol('WHALE_AUTH_STRATEGY_OPTIONS')

export interface AuthPrincipalReader {
  findActiveUser(uid: number): Promise<{ id: number } | null>
  getRoles(uid: number, audience: AuthAudience): Promise<string[]>
}

export interface AuthPrincipal {
  uid: number
  roles: string[]
  status: 'active' | 'disabled'
  passwordVersion: string
  tokenVersion: number
  policyVersion: number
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
  getAuthState(uid: number, token: string | null): Promise<{
    principal: AuthPrincipal
    revoked: boolean
  } | null>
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
