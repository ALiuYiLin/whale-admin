import type { TodoDto, TodoQueryDto, TodoUpdateDto } from '../dto/todo.dto'
import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'

import { paginate } from '@whale-admin/server-common/pagination/index'

import { Pagination } from '@whale-admin/server-common/pagination/pagination'
import { Repository } from 'typeorm'
import { BaseRepository } from '~/core/database/repository/base.repository'
import { TodoEntity } from '~/modules/todo/entities/todo.entity'

@Injectable()
export class TodoRepository extends BaseRepository<TodoEntity> {
  constructor(
    @InjectRepository(TodoEntity)
    repository: Repository<TodoEntity>,
  ) {
    super(repository)
  }

  async list({ page, pageSize }: TodoQueryDto): Promise<Pagination<TodoEntity>> {
    return paginate(this.repository, { page, pageSize })
  }

  async create(dto: TodoDto): Promise<void> {
    await this.repository.save(dto)
  }

  async update(id: number, dto: TodoUpdateDto): Promise<void> {
    await this.repository.update(id, dto)
  }

  async remove(entity: TodoEntity): Promise<void> {
    await this.repository.remove(entity)
  }
}
