import { Module } from '@nestjs/common'

import { RouterModule } from '@nestjs/core'

import { DeptModule, MenuModule, ParamConfigModule, RoleModule, UserModule } from '@whale-admin/server-access'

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
