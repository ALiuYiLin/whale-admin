import { Module } from '@nestjs/common'

import { RouterModule } from '@nestjs/core'

import { DeptModule, MenuModule, ParamConfigModule, RoleModule, UserModule } from '@whale-admin/server-access'

import { DictItemModule } from '~/modules/system/dict-item/dict-item.module'
import { DictTypeModule } from '~/modules/system/dict-type/dict-type.module'
import { LogModule } from '~/modules/system/log/log.module'

const modules = [
  UserModule,
  RoleModule,
  MenuModule,
  DeptModule,
  DictTypeModule,
  DictItemModule,
  ParamConfigModule,
  LogModule,
]

@Module({
  imports: [
    ...modules,
    RouterModule.register([
      {
        path: 'system',
        module: SystemModule,
        children: [DictTypeModule, DictItemModule, ParamConfigModule, LogModule],
      },
    ]),
  ],
  exports: [...modules],
})
export class SystemModule {}
