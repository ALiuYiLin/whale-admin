import { PermissionModule } from '@whale-admin/server-access'
import { defineExtension } from '@whale-admin/server-contracts'

export function createRbacExtension() {
  return defineExtension({
    name: 'rbac',
    module: PermissionModule.forRoot(),
  })
}
