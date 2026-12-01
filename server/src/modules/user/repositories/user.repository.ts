import type { UserQueryDto } from '../dto/user.dto'
import type { Pagination } from '~/shared/pagination/pagination'
import { Injectable } from '@nestjs/common'
import { InjectEntityManager, InjectRepository } from '@nestjs/typeorm'

import { isNil } from 'lodash'
import { EntityManager, In, Like, Repository } from 'typeorm'
import { ROOT_ROLE_ID } from '~/common/constants/system.constant'
import { BaseRepository } from '~/core/database/repository/base.repository'
import { DeptEntity } from '~/modules/system/dept/entities/dept.entity'
import { RoleEntity } from '~/modules/system/role/entities/role.entity'
import { UserStatus } from '~/modules/user/constant'
import { UserEntity } from '~/modules/user/entities/user.entity'
import { paginate } from '~/shared/pagination/index'

export interface CreateUserInput {
  username: string
  password: string
  psalt: string
  data: Record<string, any>
  roleIds?: number[]
  deptId?: number
}

@Injectable()
export class UserRepository extends BaseRepository<UserEntity> {
  constructor(
    @InjectRepository(UserEntity)
    repository: Repository<UserEntity>,
    @InjectRepository(RoleEntity)
    private readonly roleRepository: Repository<RoleEntity>,
    @InjectRepository(DeptEntity)
    private readonly deptRepository: Repository<DeptEntity>,
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {
    super(repository)
  }

  findEnabledById(id: number): Promise<UserEntity | null> {
    return this.repository
      .createQueryBuilder('user')
      .where({ id, status: UserStatus.Enabled })
      .getOne()
  }

  findEnabledByUsername(username: string): Promise<UserEntity | null> {
    return this.repository
      .createQueryBuilder('user')
      .where({ username, status: UserStatus.Enabled })
      .getOne()
  }

  findAccountInfo(uid: number): Promise<UserEntity | null> {
    return this.repository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.roles', 'role')
      .where('user.id = :uid', { uid })
      .getOne()
  }

  findDetailedById(id: number): Promise<UserEntity | null> {
    return this.repository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.roles', 'roles')
      .leftJoinAndSelect('user.dept', 'dept')
      .where('user.id = :id', { id })
      .getOne()
  }

  override findById(id: number): Promise<UserEntity | null> {
    return this.repository.findOneBy({ id })
  }

  findByUsername(username: string): Promise<UserEntity | null> {
    return this.repository.findOneBy({ username })
  }

  countByDeptId(deptId: number): Promise<number> {
    return this.repository.countBy({ dept: { id: deptId } })
  }

  async update(id: number, data: Record<string, any>): Promise<void> {
    await this.repository.update(id, data)
  }

  async updatePassword(id: number, password: string): Promise<void> {
    await this.repository.update({ id }, { password })
  }

  findByIds(ids: number[]): Promise<UserEntity[]> {
    return this.repository.findBy({ id: In(ids) })
  }

  findByRoleIds(roleIds: number[]): Promise<UserEntity[]> {
    return this.repository.find({
      where: {
        roles: { id: In(roleIds) },
      },
    })
  }

  async deleteMany(ids: number[]): Promise<void> {
    await this.repository.delete(ids)
  }

  async findRootUserId(): Promise<number> {
    const user = await this.repository.findOneBy({ roles: { id: ROOT_ROLE_ID } })
    return user.id
  }

  async list({ page, pageSize, username, nickname, deptId, email, status }: UserQueryDto): Promise<Pagination<UserEntity>> {
    const queryBuilder = this.repository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.dept', 'dept')
      .leftJoinAndSelect('user.roles', 'role')
      .where({
        ...(username ? { username: Like(`%${username}%`) } : null),
        ...(nickname ? { nickname: Like(`%${nickname}%`) } : null),
        ...(email ? { email: Like(`%${email}%`) } : null),
        ...(!isNil(status) ? { status } : null),
      })

    if (deptId)
      queryBuilder.andWhere('dept.id = :deptId', { deptId })

    return paginate<UserEntity>(queryBuilder, { page, pageSize })
  }

  async createUser({ username, password, psalt, data, roleIds, deptId }: CreateUserInput): Promise<UserEntity> {
    return this.entityManager.transaction(async (manager) => {
      const user = manager.create(UserEntity, {
        username,
        password,
        ...data,
        psalt,
        roles: roleIds ? await this.roleRepository.findBy({ id: In(roleIds) }) : [],
        dept: deptId ? await this.deptRepository.findOneBy({ id: deptId }) : null,
      })
      return manager.save(user)
    })
  }

  async updateUser(id: number, data: Record<string, any>, roleIds?: number[], deptId?: number): Promise<void> {
    await this.entityManager.transaction(async (manager) => {
      await manager.update(UserEntity, id, data)

      const user = await manager.getRepository(UserEntity).findOne({
        where: { id },
        relations: ['roles', 'dept'],
      })

      if (roleIds) {
        await manager
          .createQueryBuilder()
          .relation(UserEntity, 'roles')
          .of(id)
          .addAndRemove(roleIds, user.roles)
      }

      if (deptId) {
        await manager
          .createQueryBuilder()
          .relation(UserEntity, 'dept')
          .of(id)
          .set(deptId)
      }
    })
  }

  async register(username: string, password: string, psalt: string): Promise<void> {
    await this.repository.save({
      username,
      password,
      status: 1,
      psalt,
    })
  }
}
