import { Module } from '@nestjs/common'

import { RouterModule } from '@nestjs/core'

import { DeptModule } from '~/modules/system/dept/dept.module'

import { DictItemModule } from '~/modules/system/dict-item/dict-item.module'
import { DictTypeModule } from '~/modules/system/dict-type/dict-type.module'
import { LogModule } from '~/modules/system/log/log.module'
import { MenuModule } from '~/modules/system/menu/menu.module'
import { OnlineModule } from '~/modules/system/online/online.module'
import { ParamConfigModule } from '~/modules/system/param-config/param-config.module'
import { RoleModule } from '~/modules/system/role/role.module'
import { ServeModule } from '~/modules/system/serve/serve.module'
import { TaskModule } from '~/modules/system/task/task.module'
import { UserModule } from '~/modules/user/user.module'

const modules = [
  UserModule,
  RoleModule,
  MenuModule,
  DeptModule,
  DictTypeModule,
  DictItemModule,
  ParamConfigModule,
  LogModule,
  TaskModule,
  OnlineModule,
  ServeModule,
]

@Module({
  imports: [
    ...modules,
    RouterModule.register([
      {
        path: 'system',
        module: SystemModule,
        children: [...modules],
      },
    ]),
  ],
  exports: [...modules],
})
export class SystemModule {}
