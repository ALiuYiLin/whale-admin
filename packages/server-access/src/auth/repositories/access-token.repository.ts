import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'

import { AccessTokenEntity } from '../entities/access-token.entity'

@Injectable()
export class AccessTokenRepository {
  constructor(
    @InjectRepository(AccessTokenEntity)
    private readonly repository: Repository<AccessTokenEntity>,
  ) {}

  async create(value: string, uid: number, expiredAt: Date): Promise<AccessTokenEntity> {
    return this.repository.save(this.repository.create({
      value,
      userId: uid,
      expired_at: expiredAt,
    }))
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
      relations: ['refreshToken'],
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
