import { defineExtension } from '@whale-admin/server-contracts'

import { ExtensionTodoModule } from './module'
import { TODO_PERMISSIONS } from './permissions'

export const TodoExtension = defineExtension({
  name: 'todo',
  module: ExtensionTodoModule,
  prefix: 'extensions/todo',
  permissions: [
    {
      code: TODO_PERMISSIONS.LIST,
      name: 'Todo 扩展示例列表',
      group: 'extension',
      audience: 'admin',
    },
    {
      code: TODO_PERMISSIONS.CREATE,
      name: '新增 Todo',
      group: 'extension',
      audience: 'admin',
    },
    {
      code: TODO_PERMISSIONS.UPDATE,
      name: '更新 Todo',
      group: 'extension',
      audience: 'admin',
    },
    {
      code: TODO_PERMISSIONS.DELETE,
      name: '删除 Todo',
      group: 'extension',
      audience: 'admin',
    },
  ],
  adminMenus: [
    {
      path: '/extensions/todo',
      name: 'Todo 扩展示例',
      permission: TODO_PERMISSIONS.LIST,
    },
  ],
})
