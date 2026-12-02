import { defineExtension } from '@whale-admin/server-contracts'

import { PermissionModule } from './permission.module'

export const RbacExtension = defineExtension({
  name: 'rbac',
  module: PermissionModule.forRoot(),
})
