import type { LoginLogQueryDto } from '../dto/log.dto'

import type { LoginLogInfo } from '~/modules/system/log/models/log.model'

import { Injectable } from '@nestjs/common'

import { getIpAddress } from '@whale-admin/server-common/utils/ip.util'

import { UAParser } from 'ua-parser-js'

import { LoginLogRepository } from '~/modules/system/log/repositories/login-log.repository'

async function parseLoginLog(e: any, parser: UAParser): Promise<LoginLogInfo> {
  const uaResult = parser.setUA(e.login_log_ua).getResult()

  return {
    id: e.login_log_id,
    ip: e.login_log_ip,
    address: e.login_log_address,
    os: `${`${uaResult.os.name ?? ''} `}${uaResult.os.version}`,
    browser: `${`${uaResult.browser.name ?? ''} `}${uaResult.browser.version}`,
    username: e.user_username,
    time: e.login_log_created_at,
  }
}

@Injectable()
export class LoginLogService {
  constructor(private readonly loginLogRepository: LoginLogRepository) {}

  async create(uid: number, ip: string, ua: string): Promise<void> {
    try {
      const address = await getIpAddress(ip)
      await this.loginLogRepository.create(uid, ip, ua, address)
    }
    catch (e) {
      console.error(e)
    }
  }

  async list(dto: LoginLogQueryDto) {
    const { items, ...rest } = await this.loginLogRepository.rawPage(dto)

    const parser = new UAParser()
    const loginLogInfos = await Promise.all(
      items.map((item: any) => parseLoginLog(item, parser)),
    )

    return {
      items: loginLogInfos,
      ...rest,
    }
  }

  async clearLog(): Promise<void> {
    await this.loginLogRepository.clearLog()
  }

  async clearLogBeforeTime(time: Date): Promise<void> {
    await this.loginLogRepository.clearLogBeforeTime(time)
  }
}
