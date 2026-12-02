import { defineExtension } from '@whale-admin/server-contracts'

import { LogModule } from './log/log.module'

export function createLogExtension() {
  return defineExtension({
    name: 'log',
    module: LogModule,
  })
}
