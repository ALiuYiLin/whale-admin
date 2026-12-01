import type { OnApplicationBootstrap } from '@nestjs/common'
import type { WhaleExtension } from '@whale-admin/server-core'

import { Inject, Injectable, Logger, Optional } from '@nestjs/common'
import { WHALE_EXTENSIONS } from '@whale-admin/server-core'

import { PermissionService } from './permission.service'

@Injectable()
export class PermissionSyncService implements OnApplicationBootstrap {
  private readonly logger = new Logger(PermissionSyncService.name)

  constructor(
    private readonly permissionService: PermissionService,
    @Optional()
    @Inject(WHALE_EXTENSIONS)
    private readonly extensions: WhaleExtension[] = [],
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const extensionPermissions = (this.extensions ?? []).flatMap(extension =>
      (extension.permissions ?? []).map(permission => ({
        code: permission.code,
        name: permission.name,
        group: permission.group,
        audience: permission.audience,
        source: 'extension',
      })),
    )

    await this.permissionService.syncDefinitions(extensionPermissions)
    await this.permissionService.syncMenuDefinitions()
    await this.permissionService.syncAllRoleMenuPermissions()

    this.logger.log(
      `permission sync done: ${extensionPermissions.length} extension permissions, ${this.extensions?.length ?? 0} extensions`,
    )
  }
}
