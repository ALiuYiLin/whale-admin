import { randomUUID } from 'node:crypto'

import { Inject, Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import dayjs from 'dayjs'

import {
  AUTH_CACHE_PORT,
  AUTH_SECURITY_OPTIONS,
  AUTH_TOKEN_STORE_PORT,
  onlineUserKey,
  type AuthAccessTokenRecord,
  type AuthCachePort,
  type AuthSecurityOptions,
  type AuthTokenStorePort,
} from './auth.ports'
import { RoleService } from '../rbac/role/services/role.service'
import type { AuthUserInfo } from './types'

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly roleService: RoleService,
    @Inject(AUTH_TOKEN_STORE_PORT)
    private readonly store: AuthTokenStorePort,
    @Inject(AUTH_CACHE_PORT)
    private readonly cache: AuthCachePort,
    @Inject(AUTH_SECURITY_OPTIONS)
    private readonly options: AuthSecurityOptions,
  ) {}

  async refreshToken(value: string) {
    const accessToken = await this.store.findAccessToken(value, true)
    const refreshToken = accessToken?.refreshToken

    if (!accessToken || !refreshToken)
      return null

    if (dayjs().isAfter(refreshToken.expiredAt))
      return null

    const roleIds = await this.roleService.getRoleIdsByUser(accessToken.userId)
    const roleValues = await this.roleService.getRoleValues(roleIds)
    const token = await this.generateAccessToken(accessToken.userId, roleValues)

    await this.store.removeAccessToken(value)
    return token
  }

  generateJwtSign(payload: any) {
    return this.jwtService.sign(payload)
  }

  async generateAccessToken(uid: number, roles: string[] = []) {
    const payload: AuthUserInfo = {
      uid,
      pv: 1,
      roles,
      aud: this.options.audience,
    }
    const jwtSign = await this.jwtService.signAsync(payload)

    const accessToken = await this.store.createAccessToken(
      jwtSign,
      uid,
      dayjs().add(this.options.jwtExpire, 'second').toDate(),
    )

    const refreshToken = await this.generateRefreshToken(accessToken, dayjs())

    return {
      accessToken: jwtSign,
      refreshToken,
    }
  }

  async generateRefreshToken(accessToken: AuthAccessTokenRecord, now: dayjs.Dayjs): Promise<string> {
    const refreshTokenSign = await this.jwtService.signAsync(
      { uuid: randomUUID() },
      { secret: this.options.refreshSecret },
    )

    await this.store.createRefreshToken(
      refreshTokenSign,
      now.add(this.options.refreshExpire, 'second').toDate(),
      accessToken.id,
    )

    return refreshTokenSign
  }

  async checkAccessToken(value: string): Promise<boolean> {
    try {
      await this.verifyAccessToken(value)
      const token = await this.store.findAccessToken(value)
      return Boolean(token)
    }
    catch {
      return false
    }
  }

  async hasIssuedAccessToken(value: string): Promise<boolean> {
    if (!value)
      return false

    try {
      await this.verifyAccessToken(value)
      return this.store.existsAccessToken(value)
    }
    catch {
      return false
    }
  }

  async removeAccessToken(value: string): Promise<void> {
    const accessToken = await this.store.findAccessToken(value)
    if (accessToken) {
      await this.cache.del(onlineUserKey(accessToken.id))
      await this.store.removeAccessToken(value)
    }
  }

  async removeRefreshToken(value: string): Promise<void> {
    const refreshToken = await this.store.findRefreshToken(value)
    if (refreshToken) {
      await this.cache.del(onlineUserKey(refreshToken.accessToken.id))
      await this.store.removeAccessToken(refreshToken.accessToken.value)
      await this.store.removeRefreshToken(value)
    }
  }

  async verifyAccessToken(token: string): Promise<AuthUserInfo> {
    return this.jwtService.verifyAsync(token)
  }
}
