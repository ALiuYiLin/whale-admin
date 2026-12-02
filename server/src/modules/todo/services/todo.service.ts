import type { Pagination } from '@whale-admin/server-common/pagination/pagination'

import type { TodoDto, TodoQueryDto, TodoUpdateDto } from '../dto/todo.dto'
import type { TodoEntity } from '~/modules/todo/entities/todo.entity'
import { Injectable, NotFoundException } from '@nestjs/common'

import { TodoRepository } from '~/modules/todo/repositories/todo.repository'

@Injectable()
export class TodoService {
  constructor(private readonly todoRepository: TodoRepository) {}

  async list(dto: TodoQueryDto): Promise<Pagination<TodoEntity>> {
    return this.todoRepository.list(dto)
  }

  async detail(id: number): Promise<TodoEntity> {
    const item = await this.todoRepository.findById(id)
    if (!item)
      throw new NotFoundException('未找到该记录')

    return item
  }

  async create(dto: TodoDto): Promise<void> {
    await this.todoRepository.create(dto)
  }

  async update(id: number, dto: TodoUpdateDto): Promise<void> {
    await this.todoRepository.update(id, dto)
  }

  async delete(id: number): Promise<void> {
    const item = await this.detail(id)
    await this.todoRepository.remove(item)
  }
}
