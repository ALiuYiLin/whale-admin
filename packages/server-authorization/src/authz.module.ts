import { Global, Module } from '@nestjs/common'

import { AuthzSnapshotService } from './authz-snapshot.service'
import { RBAC_CHECKER } from './types'

@Global()
@Module({
  providers: [
    AuthzSnapshotService,
    {
      provide: RBAC_CHECKER,
      inject: [AuthzSnapshotService],
      useFactory: (snapshot: AuthzSnapshotService) => ({
        getPermissions: (roles: string[]) => snapshot.getPermissions(roles),
      }),
    },
  ],
  exports: [AuthzSnapshotService, RBAC_CHECKER],
})
export class AuthzModule {}
