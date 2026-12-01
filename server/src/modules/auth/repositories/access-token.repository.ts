import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'

import { BaseRepository } from '~/core/database/repository/base.repository'
import { AccessTokenEntity } from '~/modules/auth/entities/access-token.entity'

@Injectable()
export class AccessTokenRepository extends BaseRepository<AccessTokenEntity> {
  constructor(
    @InjectRepository(AccessTokenEntity)
    repository: Repository<AccessTokenEntity>,
  ) {
    super(repository)
  }

  async create(value: string, uid: number, expiredAt: Date): Promise<AccessTokenEntity> {
    const token = this.repository.create({
      value,
      user: { id: uid } as any,
      expired_at: expiredAt,
    })
    return this.repository.save(token)
  }

  findByTokenId(id: string): Promise<AccessTokenEntity | null> {
    return this.repository.findOneBy({ id })
  }

  findByValue(value: string): Promise<AccessTokenEntity | null> {
    return this.repository.findOne({ where: { value } })
  }

  findByValueWithRelations(value: string): Promise<AccessTokenEntity | null> {
    return this.repository.findOne({
      where: { value },
      relations: ['user', 'refreshToken'],
      cache: true,
    })
  }

  async existsByValue(value: string): Promise<boolean> {
    const token = await this.repository.findOne({
      where: { value },
      select: { id: true },
    })
    return Boolean(token)
  }

  async remove(token: AccessTokenEntity): Promise<void> {
    await this.repository.remove(token)
  }
}
