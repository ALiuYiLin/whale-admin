import { defineExtension } from '@whale-admin/server-contracts'

import { DictModule } from './dict.module'

export function createDictExtension() {
  return defineExtension({
    name: 'dict',
    module: DictModule,
  })
}
