import type { LoginLogQueryDto } from '../dto/log.dto'
import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'

import { paginateRaw } from '@whale-admin/server-common/pagination/index'
import { Between, LessThan, Like, Repository } from 'typeorm'
import { BaseRepository } from '~/core/database/repository/base.repository'
import { LoginLogEntity } from '~/modules/system/log/entities/login-log.entity'

@Injectable()
export class LoginLogRepository extends BaseRepository<LoginLogEntity> {
  constructor(
    @InjectRepository(LoginLogEntity)
    repository: Repository<LoginLogEntity>,
  ) {
    super(repository)
  }

  async create(uid: number, ip: string, ua: string, address: string): Promise<void> {
    await this.repository.save({
      ip,
      ua,
      address,
      user: { id: uid },
    })
  }

  async rawPage({ page, pageSize, username, ip, address, time }: LoginLogQueryDto) {
    const queryBuilder = this.repository
      .createQueryBuilder('login_log')
      .innerJoinAndSelect('login_log.user', 'user')
      .where({
        ...(ip && { ip: Like(`%${ip}%`) }),
        ...(address && { address: Like(`%${address}%`) }),
        ...(time && { createdAt: Between(time[0], time[1]) }),
        ...(username && {
          user: {
            username: Like(`%${username}%`),
          },
        }),
      })
      .orderBy('login_log.created_at', 'DESC')

    return paginateRaw<LoginLogEntity>(queryBuilder, { page, pageSize })
  }

  async clearLog(): Promise<void> {
    await this.repository.clear()
  }

  async clearLogBeforeTime(time: Date): Promise<void> {
    await this.repository.delete({ createdAt: LessThan(time) })
  }
}
