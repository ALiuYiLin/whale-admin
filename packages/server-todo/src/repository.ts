import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'

import { BaseRepository } from '@whale-admin/server-db-core'

import { ExtensionTodoEntity } from './entity'

export interface TodoInput {
  title: string
  completed?: boolean
}

@Injectable()
export class ExtensionTodoRepository extends BaseRepository<ExtensionTodoEntity> {
  constructor(
    @InjectRepository(ExtensionTodoEntity)
    repository: Repository<ExtensionTodoEntity>,
  ) {
    super(repository)
  }

  list(): Promise<ExtensionTodoEntity[]> {
    return this.repository.find({ order: { id: 'DESC' } })
  }

  create(input: TodoInput): Promise<ExtensionTodoEntity> {
    return this.repository.save(this.repository.create(input))
  }

  async update(id: number, input: Partial<TodoInput>): Promise<void> {
    await this.repository.update(id, input)
  }

  async remove(entity: ExtensionTodoEntity): Promise<void> {
    await this.repository.remove(entity)
  }
}
