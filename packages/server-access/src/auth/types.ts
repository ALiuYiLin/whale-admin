import type { AccessAudience } from '@whale-admin/server-contracts'

export type AuthAudience = AccessAudience

export type { AuthUserInfo } from '@whale-admin/server-contracts'

export interface AuthStrategyOptions {
  secret: string
  audience: AuthAudience
}

export const AUTH_STRATEGY_OPTIONS = Symbol('WHALE_AUTH_STRATEGY_OPTIONS')

export interface AuthPrincipal {
  uid: number
  roles: string[]
  status: 'active' | 'disabled'
  passwordVersion: string
  tokenVersion: number
  policyVersion: number
}

export interface AuthGuardRuntime {
  whiteList: string[]
  checkDemoMode?: (method: string, url: string) => void
  checkAccessToken(token: string): Promise<boolean>
  getAuthState(uid: number, token: string | null): Promise<{
    principal: AuthPrincipal
    revoked: boolean
  } | null>
}

export const AUTH_GUARD_RUNTIME = Symbol('WHALE_AUTH_GUARD_RUNTIME')

export interface AuthErrorFactory {
  invalidLogin: () => Error
  userNotFound: () => Error
  invalidUsernamePassword: () => Error
  invalidVerificationCode: () => Error
}

export const AUTH_ERROR_FACTORY = Symbol('WHALE_AUTH_ERROR_FACTORY')
