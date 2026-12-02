import { randomUUID } from 'node:crypto'

import { Inject, Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import Redis from 'ioredis'
import dayjs from 'dayjs'

import { InjectRedis } from '@whale-admin/server-common/decorators/inject-redis.decorator'

import { RoleService } from '@whale-admin/server-rbac'

import { AUTH_SECURITY_OPTIONS, onlineUserKey, type AuthSecurityOptions } from './auth.ports'
import { type AccessTokenEntity } from './entities/access-token.entity'
import { AccessTokenRepository } from './repositories/access-token.repository'
import { RefreshTokenRepository } from './repositories/refresh-token.repository'
import type { AuthUserInfo } from './types'

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly roleService: RoleService,
    private readonly accessTokenRepository: AccessTokenRepository,
    private readonly refreshTokenRepository: RefreshTokenRepository,
    @InjectRedis()
    private readonly cache: Redis,
    @Inject(AUTH_SECURITY_OPTIONS)
    private readonly options: AuthSecurityOptions,
  ) {}

  async refreshToken(value: string) {
    const accessToken = await this.accessTokenRepository.findByValueWithRelations(value)
    const refreshToken = accessToken?.refreshToken

    if (!accessToken || !refreshToken)
      return null

    if (dayjs().isAfter(refreshToken.expired_at))
      return null

    const roleIds = await this.roleService.getRoleIdsByUser(accessToken.userId)
    const roleValues = await this.roleService.getRoleValues(roleIds)
    const token = await this.generateAccessToken(accessToken.userId, roleValues)

    await this.removeAccessToken(value)
    return token
  }

  async generateAccessToken(uid: number, roles: string[] = []) {
    const payload: AuthUserInfo = {
      uid,
      pv: 1,
      roles,
      aud: this.options.audience,
    }
    const jwtSign = await this.jwtService.signAsync(payload)

    const accessToken = await this.accessTokenRepository.create(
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

  async generateRefreshToken(accessToken: AccessTokenEntity, now: dayjs.Dayjs): Promise<string> {
    const refreshTokenSign = await this.jwtService.signAsync(
      { uuid: randomUUID() },
      { secret: this.options.refreshSecret },
    )

    await this.refreshTokenRepository.create(
      refreshTokenSign,
      now.add(this.options.refreshExpire, 'second').toDate(),
      accessToken,
    )

    return refreshTokenSign
  }

  async checkAccessToken(value: string): Promise<boolean> {
    try {
      await this.verifyAccessToken(value)
      const token = await this.accessTokenRepository.findByValue(value)
      return Boolean(token)
    }
    catch {
      return false
    }
  }

  async removeAccessToken(value: string): Promise<void> {
    const accessToken = await this.accessTokenRepository.findByValue(value)
    if (accessToken) {
      await this.cache.del(onlineUserKey(accessToken.id))
      await this.accessTokenRepository.remove(accessToken)
    }
  }

  async removeRefreshToken(value: string): Promise<void> {
    const refreshToken = await this.refreshTokenRepository.findByValueWithAccess(value)
    if (refreshToken?.accessToken) {
      await this.cache.del(onlineUserKey(refreshToken.accessToken.id))
      await this.accessTokenRepository.remove(refreshToken.accessToken)
      await this.refreshTokenRepository.remove(refreshToken)
    }
  }

  async verifyAccessToken(token: string): Promise<AuthUserInfo> {
    return this.jwtService.verifyAsync(token)
  }
}
