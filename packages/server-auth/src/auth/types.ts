import type { AccessAudience } from '@whale-admin/server-contracts'

export type AuthAudience = AccessAudience

export type { AuthUserInfo } from '@whale-admin/server-contracts'

export interface AuthPrincipal {
  uid: number
  roles: string[]
  status: 'active' | 'disabled'
  passwordVersion: string
  tokenVersion: number
  policyVersion: number
}

export interface AuthErrorFactory {
  invalidLogin: () => Error
  userNotFound: () => Error
  invalidUsernamePassword: () => Error
  invalidVerificationCode: () => Error
}

export const AUTH_ERROR_FACTORY = Symbol('WHALE_AUTH_ERROR_FACTORY')
