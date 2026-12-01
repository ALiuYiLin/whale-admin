import { Injectable, NotFoundException } from '@nestjs/common'

import { ExtensionTodoEntity } from './entity'
import { ExtensionTodoRepository, type TodoInput } from './repository'

@Injectable()
export class ExtensionTodoService {
  constructor(private readonly repository: ExtensionTodoRepository) {}

  list(): Promise<ExtensionTodoEntity[]> {
    return this.repository.list()
  }

  create(input: TodoInput): Promise<ExtensionTodoEntity> {
    return this.repository.create(input)
  }

  async update(id: number, input: Partial<TodoInput>): Promise<ExtensionTodoEntity> {
    const item = await this.repository.findById(id)
    if (!item)
      throw new NotFoundException('Todo not found')

    await this.repository.update(id, input)
    return (await this.repository.findById(id))!
  }

  async remove(id: number): Promise<void> {
    const item = await this.repository.findById(id)
    if (!item)
      throw new NotFoundException('Todo not found')

    await this.repository.remove(item)
  }
}
