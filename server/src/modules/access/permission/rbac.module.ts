import { Module } from '@nestjs/common'

import { RouterModule } from '@nestjs/core'

import { MenuModule, ParamConfigModule, RoleModule } from '@whale-admin/server-rbac'
import { DeptModule, UserModule } from '@whale-admin/server-user'

const modules = [
  UserModule,
  RoleModule,
  MenuModule,
  DeptModule,
  ParamConfigModule,
]

@Module({
  imports: [
    ...modules,
    RouterModule.register([
      {
        path: 'system',
        module: RbacHttpModule,
        children: [ParamConfigModule],
      },
    ]),
  ],
  exports: [...modules],
})
export class RbacHttpModule {}
