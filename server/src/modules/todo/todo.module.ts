import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { TodoEntity } from '~/modules/todo/entities/todo.entity'

import { TodoController } from './controllers/todo.controller'
import { TodoRepository } from './repositories/todo.repository'
import { TodoService } from './services/todo.service'

const repositories = [TodoRepository]
const services = [TodoService]

@Module({
  imports: [TypeOrmModule.forFeature([TodoEntity])],
  controllers: [TodoController],
  providers: [...repositories, ...services],
  exports: [TypeOrmModule, ...repositories, ...services],
})
export class TodoModule {}
