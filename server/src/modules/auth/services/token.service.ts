import { Inject, Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import dayjs from 'dayjs'
import Redis from 'ioredis'

import { InjectRedis } from '~/common/decorators/inject-redis.decorator'

import { generateUUID } from '~/common/utils/index'
import { ISecurityConfig, SecurityConfig } from '~/config/index'
import { genOnlineUserKey } from '~/core/cache/keys'
import { AccessTokenEntity } from '~/modules/auth/entities/access-token.entity'
import { AccessTokenRepository } from '~/modules/auth/repositories/access-token.repository'
import { RefreshTokenRepository } from '~/modules/auth/repositories/refresh-token.repository'
import { RoleService } from '~/modules/system/role/services/role.service'

/**
 * 令牌服务
 */
@Injectable()
export class TokenService {
  constructor(
    private jwtService: JwtService,
    private roleService: RoleService,
    private accessTokenRepository: AccessTokenRepository,
    private refreshTokenRepository: RefreshTokenRepository,
    @InjectRedis() private redis: Redis,
    @Inject(SecurityConfig.KEY) private securityConfig: ISecurityConfig,
  ) {}

  async refreshToken(accessToken: AccessTokenEntity) {
    const { user, refreshToken } = accessToken

    if (refreshToken) {
      const now = dayjs()
      if (now.isAfter(refreshToken.expired_at))
        return null

      const roleIds = await this.roleService.getRoleIdsByUser(user.id)
      const roleValues = await this.roleService.getRoleValues(roleIds)
      const token = await this.generateAccessToken(user.id, roleValues)

      await this.accessTokenRepository.remove(accessToken)
      return token
    }
    return null
  }

  generateJwtSign(payload: any) {
    return this.jwtService.sign(payload)
  }

  async generateAccessToken(uid: number, roles: string[] = []) {
    const payload: IAuthUser = { uid, pv: 1, roles, aud: this.securityConfig.audience }
    const jwtSign = await this.jwtService.signAsync(payload)

    const accessToken = await this.accessTokenRepository.create(
      jwtSign,
      uid,
      dayjs().add(this.securityConfig.jwtExprire, 'second').toDate(),
    )

    const refreshToken = await this.generateRefreshToken(accessToken, dayjs())

    return {
      accessToken: jwtSign,
      refreshToken,
    }
  }

  async generateRefreshToken(accessToken: AccessTokenEntity, now: dayjs.Dayjs): Promise<string> {
    const refreshTokenSign = await this.jwtService.signAsync(
      { uuid: generateUUID() },
      { secret: this.securityConfig.refreshSecret },
    )

    await this.refreshTokenRepository.create(
      refreshTokenSign,
      now.add(this.securityConfig.refreshExpire, 'second').toDate(),
      accessToken,
    )

    return refreshTokenSign
  }

  async checkAccessToken(value: string) {
    let isValid = false
    try {
      await this.verifyAccessToken(value)
      const res = await this.accessTokenRepository.findByValueWithRelations(value)
      isValid = Boolean(res)
    }
    catch (error) {}

    return isValid
  }

  async hasIssuedAccessToken(value: string): Promise<boolean> {
    if (!value)
      return false

    try {
      await this.verifyAccessToken(value)
      return await this.accessTokenRepository.existsByValue(value)
    }
    catch {
      return false
    }
  }

  async removeAccessToken(value: string) {
    const accessToken = await this.accessTokenRepository.findByValue(value)
    if (accessToken) {
      this.redis.del(genOnlineUserKey(accessToken.id))
      await this.accessTokenRepository.remove(accessToken)
    }
  }

  async removeRefreshToken(value: string) {
    const refreshToken = await this.refreshTokenRepository.findByValueWithAccess(value)
    if (refreshToken) {
      if (refreshToken.accessToken)
        this.redis.del(genOnlineUserKey(refreshToken.accessToken.id))
      await this.accessTokenRepository.remove(refreshToken.accessToken)
      await this.refreshTokenRepository.remove(refreshToken)
    }
  }

  async verifyAccessToken(token: string): Promise<IAuthUser> {
    return this.jwtService.verifyAsync(token)
  }
}
