import type { CaptchaLogQueryDto } from '../dto/log.dto'
import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'

import { paginate } from '@whale-admin/server-common/pagination/index'
import { LessThan, Repository } from 'typeorm'
import { BaseRepository } from '~/core/database/repository/base.repository'
import { CaptchaLogEntity } from '~/modules/system/log/entities/captcha-log.entity'

@Injectable()
export class CaptchaLogRepository extends BaseRepository<CaptchaLogEntity> {
  constructor(
    @InjectRepository(CaptchaLogEntity)
    repository: Repository<CaptchaLogEntity>,
  ) {
    super(repository)
  }

  async create(account: string, code: string, provider: 'sms' | 'email', uid?: number): Promise<void> {
    await this.repository.save({
      account,
      code,
      provider,
      userId: uid,
    })
  }

  async page({ page, pageSize }: CaptchaLogQueryDto) {
    const queryBuilder = this.repository
      .createQueryBuilder('captcha_log')
      .orderBy('captcha_log.id', 'DESC')

    return paginate<CaptchaLogEntity>(queryBuilder, { page, pageSize })
  }

  async clearLog(): Promise<void> {
    await this.repository.clear()
  }

  async clearLogBeforeTime(time: Date): Promise<void> {
    await this.repository.delete({ createdAt: LessThan(time) })
  }
}
