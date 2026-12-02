import { defineExtension } from '@whale-admin/server-contracts'

import { LogModule } from './log/log.module'

export const LogExtension = defineExtension({
  name: 'log',
  module: LogModule,
})
