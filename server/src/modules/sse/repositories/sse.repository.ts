import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { In, Repository } from 'typeorm'

import { RoleEntity } from '~/modules/system/role/entities/role.entity'
import { UserEntity } from '~/modules/user/entities/user.entity'

@Injectable()
export class SseRepository {
  constructor(
    @InjectRepository(RoleEntity)
    private readonly roleRepository: Repository<RoleEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async findRoleIdsByMenuIds(menuIds: number[]): Promise<number[]> {
    const roles = await this.roleRepository.find({
      where: { menus: { id: In(menuIds) } },
    })
    return roles.map(role => role.id)
  }

  async findUserIdsByRoleIds(roleIds: number[]): Promise<number[]> {
    const users = await this.userRepository.find({
      where: { roles: { id: In(roleIds) } },
    })
    return users.map(user => user.id)
  }
}
