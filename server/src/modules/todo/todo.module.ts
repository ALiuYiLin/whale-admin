import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { TodoController } from '~/modules/todo/controllers/todo.controller'

import { TodoEntity } from '~/modules/todo/entities/todo.entity'
import { TodoRepository } from '~/modules/todo/repositories/todo.repository'
import { TodoService } from '~/modules/todo/services/todo.service'

const repositories = [TodoRepository]
const services = [TodoService]

@Module({
  imports: [TypeOrmModule.forFeature([TodoEntity])],
  controllers: [TodoController],
  providers: [...repositories, ...services],
  exports: [TypeOrmModule, ...repositories, ...services],
})
export class TodoModule {}
