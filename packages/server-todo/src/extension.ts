import { defineExtension } from '@whale-admin/server-contracts'

import { ExtensionTodoModule } from './module'

export const TodoExtension = defineExtension({
  name: 'todo',
  module: ExtensionTodoModule,
  prefix: 'extensions/todo',
  permissions: [
    {
      code: 'extension:todo:list',
      name: 'Todo 扩展示例列表',
      group: 'extension',
      audience: 'admin',
    },
    {
      code: 'extension:todo:create',
      name: '新增 Todo',
      group: 'extension',
      audience: 'admin',
    },
    {
      code: 'extension:todo:update',
      name: '更新 Todo',
      group: 'extension',
      audience: 'admin',
    },
    {
      code: 'extension:todo:delete',
      name: '删除 Todo',
      group: 'extension',
      audience: 'admin',
    },
  ],
  adminMenus: [
    {
      path: '/extensions/todo',
      name: 'Todo 扩展示例',
      permission: 'extension:todo:list',
    },
  ],
})
