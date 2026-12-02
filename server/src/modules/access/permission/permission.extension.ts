import { PermissionModule } from '@whale-admin/server-access'
import { defineExtension } from '@whale-admin/server-contracts'

import { permissionPortProviders } from './permission-port.providers'

export function createRbacExtension() {
  return defineExtension({
    name: 'rbac',
    module: PermissionModule.forRoot({
      providers: permissionPortProviders,
    }),
  })
}
