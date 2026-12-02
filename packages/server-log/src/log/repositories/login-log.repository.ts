import type { LoginLogQueryDto } from '../dto/log.dto'
import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'

import { paginateRaw } from '@whale-admin/server-common/pagination/index'
import { LessThan, Repository } from 'typeorm'
import { BaseRepository } from '@whale-admin/server-db-core'

import { LoginLogEntity } from '../entities/login-log.entity'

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
      userId: uid,
      ip,
      ua,
      address,
    })
  }

  async rawPage({ page, pageSize, username, ip, address, time }: LoginLogQueryDto) {
    const queryBuilder = this.repository
      .createQueryBuilder('login_log')
      .innerJoin('sys_user', 'user', 'user.id = login_log.user_id')
      .select('login_log.id', 'login_log_id')
      .addSelect('login_log.ip', 'login_log_ip')
      .addSelect('login_log.address', 'login_log_address')
      .addSelect('login_log.ua', 'login_log_ua')
      .addSelect('login_log.created_at', 'login_log_created_at')
      .addSelect('user.username', 'user_username')
      .orderBy('login_log.created_at', 'DESC')

    if (ip)
      queryBuilder.andWhere('login_log.ip LIKE :ip', { ip: `%${ip}%` })
    if (address)
      queryBuilder.andWhere('login_log.address LIKE :address', { address: `%${address}%` })
    if (time)
      queryBuilder.andWhere('login_log.created_at BETWEEN :start AND :end', { start: time[0], end: time[1] })
    if (username)
      queryBuilder.andWhere('user.username LIKE :username', { username: `%${username}%` })

    return paginateRaw<LoginLogEntity>(queryBuilder, { page, pageSize })
  }

  async clearLog(): Promise<void> {
    await this.repository.clear()
  }

  async clearLogBeforeTime(time: Date): Promise<void> {
    await this.repository.delete({ createdAt: LessThan(time) })
  }
}
