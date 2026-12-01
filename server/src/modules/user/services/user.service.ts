import type { PasswordUpdateDto } from '../dto/password.dto'
import type { UserDto, UserQueryDto, UserUpdateDto } from '../dto/user.dto'
import type { AccountUpdateDto } from '~/modules/auth/dto/account.dto'

import type { RegisterDto } from '~/modules/auth/dto/auth.dto'

import type { Pagination } from '~/shared/pagination/pagination'
import { BadRequestException, Injectable } from '@nestjs/common'
import Redis from 'ioredis'
import { isEmpty, isNil } from 'lodash'

import { ErrorEnum } from '~/common/constants/error-code.constant'
import { ROOT_USER_ID, SYS_USER_INITPASSWORD } from '~/common/constants/system.constant'
import { InjectRedis } from '~/common/decorators/inject-redis.decorator'
import { BusinessException } from '~/common/exceptions/biz.exception'
import { md5, randomValue } from '~/common/utils/index'

import { genAuthPermKey, genAuthPVKey, genAuthTokenKey, genOnlineUserKey } from '~/core/cache/keys'

import { QQService } from '~/core/helper/qq.service'
import { AccessTokenRepository } from '~/modules/auth/repositories/access-token.repository'

import { ParamConfigService } from '~/modules/system/param-config/services/param-config.service'
import { assertDemoAdminAccountProtected, assertDemoAdminProfileChange, isDemoAdminProtectionEnabled } from '~/modules/user/demo-admin.util'
import { UserEntity } from '~/modules/user/entities/user.entity'
import { AccountInfo } from '~/modules/user/models/user.model'
import { UserRepository } from '~/modules/user/repositories/user.repository'

@Injectable()
export class UserService {
  constructor(
    @InjectRedis()
    private readonly redis: Redis,
    private readonly userRepository: UserRepository,
    private readonly accessTokenRepository: AccessTokenRepository,
    private readonly paramConfigService: ParamConfigService,
    private readonly qqService: QQService,
  ) {}

  async findUserById(id: number): Promise<UserEntity | undefined> {
    return this.userRepository.findEnabledById(id)
  }

  async findUserByUserName(username: string): Promise<UserEntity | undefined> {
    return this.userRepository.findEnabledByUsername(username)
  }

  async getAccountInfo(uid: number): Promise<AccountInfo> {
    const user = await this.userRepository.findAccountInfo(uid)
    if (isEmpty(user))
      throw new BusinessException(ErrorEnum.USER_NOT_FOUND)

    delete user?.psalt
    return user
  }

  async updateAccountInfo(uid: number, info: AccountUpdateDto): Promise<void> {
    const user = await this.userRepository.findById(uid)
    if (isEmpty(user))
      throw new BusinessException(ErrorEnum.USER_NOT_FOUND)

    const data = {
      ...(info.nickname ? { nickname: info.nickname } : null),
      ...(info.avatar ? { avatar: info.avatar } : null),
      ...(info.email ? { email: info.email } : null),
      ...(info.phone ? { phone: info.phone } : null),
      ...(info.qq ? { qq: info.qq } : null),
      ...(info.remark ? { remark: info.remark } : null),
    }

    if (!info.avatar && info.qq && info.qq !== user.qq)
      data.avatar = await this.qqService.getAvater(info.qq)

    await this.userRepository.update(uid, data)
  }

  async updatePassword(uid: number, dto: PasswordUpdateDto): Promise<void> {
    const user = await this.userRepository.findById(uid)
    if (isEmpty(user))
      throw new BusinessException(ErrorEnum.USER_NOT_FOUND)

    assertDemoAdminAccountProtected(user)

    const comparePassword = md5(`${dto.oldPassword}${user.psalt}`)
    if (user.password !== comparePassword)
      throw new BusinessException(ErrorEnum.PASSWORD_MISMATCH)

    await this.userRepository.updatePassword(uid, md5(`${dto.newPassword}${user.psalt}`))
    await this.upgradePasswordV(user.id)
  }

  async forceUpdatePassword(uid: number, password: string): Promise<void> {
    const user = await this.userRepository.findById(uid)
    assertDemoAdminAccountProtected(user)

    await this.userRepository.updatePassword(uid, md5(`${password}${user.psalt}`))
    await this.upgradePasswordV(user.id)
  }

  async create({ username, password, roleIds, deptId, ...data }: UserDto): Promise<void> {
    const exists = await this.userRepository.findByUsername(username)
    if (!isEmpty(exists))
      throw new BusinessException(ErrorEnum.SYSTEM_USER_EXISTS)

    const salt = randomValue(32)
    if (!password) {
      const initPassword = await this.paramConfigService.findValueByKey(SYS_USER_INITPASSWORD)
      password = md5(`${initPassword ?? '123456'}${salt}`)
    }
    else {
      password = md5(`${password ?? '123456'}${salt}`)
    }

    await this.userRepository.createUser({
      username,
      password,
      psalt: salt,
      data,
      roleIds,
      deptId,
    })
  }

  async update(id: number, dto: UserUpdateDto): Promise<void> {
    const { password, deptId, roleIds, status, ...data } = dto

    if (isDemoAdminProtectionEnabled()) {
      const current = await this.userRepository.findById(id)
      assertDemoAdminProfileChange(current, dto)
    }

    if (password)
      await this.forceUpdatePassword(id, password)

    await this.userRepository.updateUser(id, { ...data, status }, roleIds, deptId)

    if (status === 0)
      await this.forbidden(id)
  }

  async info(id: number): Promise<UserEntity> {
    const user = await this.userRepository.findDetailedById(id)
    delete user.password
    delete user.psalt
    return user
  }

  async delete(userIds: number[]): Promise<void | never> {
    if (isDemoAdminProtectionEnabled())
      await this.rejectProtectedDemoAdmin(userIds)

    const rootUserId = await this.findRootUserId()
    if (userIds.includes(rootUserId))
      throw new BadRequestException('不能删除root用户!')

    await this.userRepository.deleteMany(userIds)
  }

  private async rejectProtectedDemoAdmin(userIds: number[]): Promise<void> {
    if (userIds.some(id => Number(id) === ROOT_USER_ID))
      assertDemoAdminAccountProtected({ id: ROOT_USER_ID })

    if (userIds.length === 0)
      return

    const users = await this.userRepository.findByIds(userIds)
    for (const user of users)
      assertDemoAdminAccountProtected(user)
  }

  async findRootUserId(): Promise<number> {
    return this.userRepository.findRootUserId()
  }

  async list(dto: UserQueryDto): Promise<Pagination<UserEntity>> {
    return this.userRepository.list(dto)
  }

  async forbidden(uid: number, accessToken?: string): Promise<void> {
    await this.redis.del(genAuthPVKey(uid))
    await this.redis.del(genAuthTokenKey(uid))
    await this.redis.del(genAuthPermKey(uid))
    if (accessToken) {
      const token = await this.accessTokenRepository.findByValue(accessToken)
      if (token)
        this.redis.del(genOnlineUserKey(token.id))
    }
  }

  async multiForbidden(uids: number[]): Promise<void> {
    if (uids) {
      const pvs: string[] = []
      const ts: string[] = []
      const ps: string[] = []
      uids.forEach((uid) => {
        pvs.push(genAuthPVKey(uid))
        ts.push(genAuthTokenKey(uid))
        ps.push(genAuthPermKey(uid))
      })
      await this.redis.del(pvs)
      await this.redis.del(ts)
      await this.redis.del(ps)
    }
  }

  async upgradePasswordV(id: number): Promise<void> {
    const v = await this.redis.get(genAuthPVKey(id))
    if (!isEmpty(v))
      await this.redis.set(genAuthPVKey(id), Number.parseInt(v) + 1)
  }

  async exist(username: string) {
    const user = await this.userRepository.findByUsername(username)
    if (isNil(user))
      throw new BusinessException(ErrorEnum.SYSTEM_USER_EXISTS)

    return true
  }

  async register({ username, ...data }: RegisterDto): Promise<void> {
    const exists = await this.userRepository.findByUsername(username)
    if (!isEmpty(exists))
      throw new BusinessException(ErrorEnum.SYSTEM_USER_EXISTS)

    const salt = randomValue(32)
    const password = md5(`${data.password ?? 'a123456'}${salt}`)
    await this.userRepository.register(username, password, salt)
  }
}
