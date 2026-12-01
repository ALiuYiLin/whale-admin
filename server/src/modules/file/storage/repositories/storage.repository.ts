import type { StorageCreateDto, StoragePageDto } from '../dto/storage.dto'
import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'

import { Between, In, Like, Repository } from 'typeorm'
import { BaseRepository } from '~/core/database/repository/base.repository'
import { Storage } from '~/modules/file/storage/entities/storage.entity'
import { UserEntity } from '~/modules/user/entities/user.entity'
import { paginateRaw } from '~/shared/pagination/index'
import { PaginationTypeEnum } from '~/shared/pagination/interface'

@Injectable()
export class StorageRepository extends BaseRepository<Storage> {
  constructor(
    @InjectRepository(Storage)
    repository: Repository<Storage>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {
    super(repository)
  }

  async create(dto: StorageCreateDto, userId: number): Promise<void> {
    await this.repository.save({ ...dto, userId })
  }

  findByIds(ids: number[]): Promise<Storage[]> {
    return this.repository.findBy({ id: In(ids) })
  }

  async delete(ids: number[]): Promise<void> {
    await this.repository.delete(ids)
  }

  async list({
    page,
    pageSize,
    name,
    type,
    size,
    extName,
    time,
    username,
  }: StoragePageDto) {
    const userId = username
      ? (await this.userRepository.findOneBy({ username }))?.id
      : undefined

    const queryBuilder = this.repository
      .createQueryBuilder('storage')
      .leftJoinAndSelect('sys_user', 'user', 'storage.user_id = user.id')
      .where({
        ...(name && { name: Like(`%${name}%`) }),
        ...(type && { type }),
        ...(extName && { extName }),
        ...(size && { size: Between(size[0], size[1]) }),
        ...(time && { createdAt: Between(time[0], time[1]) }),
        ...(username && { userId }),
      })
      .orderBy('storage.created_at', 'DESC')

    return paginateRaw<Storage>(queryBuilder, {
      page,
      pageSize,
      paginationType: PaginationTypeEnum.LIMIT_AND_OFFSET,
    })
  }

  count(): Promise<number> {
    return this.repository.count()
  }
}
