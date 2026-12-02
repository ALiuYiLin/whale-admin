import { Inject, Injectable, Logger, Optional, type OnApplicationBootstrap } from '@nestjs/common'

import { WHALE_EXTENSIONS, type WhaleExtension } from '@whale-admin/server-contracts'

import { AuthzSnapshotService } from '@whale-admin/server-authorization'
import { PermissionService } from './permission.service'

@Injectable()
export class PermissionSyncService implements OnApplicationBootstrap {
  private readonly logger = new Logger(PermissionSyncService.name)

  constructor(
    private readonly permissionService: PermissionService,
    private readonly snapshot: AuthzSnapshotService,
    @Optional()
    @Inject(WHALE_EXTENSIONS)
    private readonly extensions: WhaleExtension[] = [],
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const extensionPermissions = (this.extensions ?? []).flatMap(extension =>
      (extension.permissions ?? []).map(permission => ({
        code: permission.code,
        name: permission.name,
        description: permission.name,
        status: 'active',
      })),
    )

    await this.permissionService.syncDefinitions(extensionPermissions)
    await this.snapshot.reload()

    this.logger.log(
      `permission sync done: ${extensionPermissions.length} extension permissions, ${this.extensions?.length ?? 0} extensions`,
    )
  }
}
