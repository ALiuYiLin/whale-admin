import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common'

import { ExtensionTodoService } from './service'

@Controller('extensions/todo')
export class ExtensionTodoController {
  constructor(private readonly service: ExtensionTodoService) {}

  @Get()
  list() {
    return this.service.list()
  }

  @Post()
  create(@Body() body: { title: string, completed?: boolean }) {
    return this.service.create({ title: body.title, completed: body.completed })
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { title?: string, completed?: boolean },
  ) {
    return this.service.update(id, body)
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.service.remove(id)
  }
}
