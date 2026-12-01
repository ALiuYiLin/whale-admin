import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'

import { BaseRepository } from '~/core/database/repository/base.repository'
import { AccessTokenEntity } from '~/modules/auth/entities/access-token.entity'
import { RefreshTokenEntity } from '~/modules/auth/entities/refresh-token.entity'

@Injectable()
export class RefreshTokenRepository extends BaseRepository<RefreshTokenEntity> {
  constructor(
    @InjectRepository(RefreshTokenEntity)
    repository: Repository<RefreshTokenEntity>,
  ) {
    super(repository)
  }

  async create(value: string, expiredAt: Date, accessToken: AccessTokenEntity): Promise<RefreshTokenEntity> {
    const token = this.repository.create({
      value,
      expired_at: expiredAt,
      accessToken,
    })
    return this.repository.save(token)
  }

  findByValueWithAccess(value: string): Promise<RefreshTokenEntity | null> {
    return this.repository.findOne({
      where: { value },
      relations: ['accessToken'],
    })
  }

  async remove(token: RefreshTokenEntity): Promise<void> {
    await this.repository.remove(token)
  }
}
