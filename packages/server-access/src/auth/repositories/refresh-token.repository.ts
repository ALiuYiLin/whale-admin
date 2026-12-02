import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'

import { AccessTokenEntity } from '../entities/access-token.entity'
import { RefreshTokenEntity } from '../entities/refresh-token.entity'

@Injectable()
export class RefreshTokenRepository {
  constructor(
    @InjectRepository(RefreshTokenEntity)
    private readonly repository: Repository<RefreshTokenEntity>,
  ) {}

  async create(value: string, expiredAt: Date, accessToken: AccessTokenEntity): Promise<RefreshTokenEntity> {
    return this.repository.save(this.repository.create({
      value,
      expired_at: expiredAt,
      accessToken,
    }))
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
