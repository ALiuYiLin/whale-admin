import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { ExtensionTodoController } from './controller'
import { ExtensionTodoEntity } from './entity'
import { ExtensionTodoRepository } from './repository'
import { ExtensionTodoService } from './service'

@Module({
  imports: [TypeOrmModule.forFeature([ExtensionTodoEntity])],
  controllers: [ExtensionTodoController],
  providers: [ExtensionTodoRepository, ExtensionTodoService],
  exports: [ExtensionTodoRepository, ExtensionTodoService],
})
export class ExtensionTodoModule {}
