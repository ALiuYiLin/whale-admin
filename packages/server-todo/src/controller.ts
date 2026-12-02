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
import { RequirePermissions } from '@whale-admin/server-contracts'

import { TODO_PERMISSIONS } from './permissions'
import { ExtensionTodoService } from './service'

@Controller('extensions/todo')
export class ExtensionTodoController {
  constructor(private readonly service: ExtensionTodoService) {}

  @Get()
  @RequirePermissions(TODO_PERMISSIONS.LIST)
  list() {
    return this.service.list()
  }

  @Post()
  @RequirePermissions(TODO_PERMISSIONS.CREATE)
  create(@Body() body: { title: string, completed?: boolean }) {
    return this.service.create({ title: body.title, completed: body.completed })
  }

  @Patch(':id')
  @RequirePermissions(TODO_PERMISSIONS.UPDATE)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { title?: string, completed?: boolean },
  ) {
    return this.service.update(id, body)
  }

  @Delete(':id')
  @RequirePermissions(TODO_PERMISSIONS.DELETE)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.service.remove(id)
  }
}
