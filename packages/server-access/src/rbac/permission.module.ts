import { Global, Module, type DynamicModule, type Provider } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { AuthzSnapshotService } from './authz-snapshot.service'
import { PermissionController } from './controllers/permission.controller'
import { IamPermissionEntity } from './entities/iam-permission.entity'
import { RoleDataRuleService } from './role-data-rule.service'
import { IamRolePermissionEntity } from './entities/iam-role-permission.entity'
import { IamRoleDataRuleEntity } from './entities/iam-role-data-rule.entity'
import { IamPolicyVersionEntity } from './entities/iam-policy-version.entity'
import { PermissionSyncService } from './permission-sync.service'
import { PermissionService } from './permission.service'
import { IamPermissionRepository } from './repositories/iam-permission.repository'

export interface PermissionModuleOptions {
  providers?: Provider[]
}

@Global()
@Module({})
export class PermissionModule {
  static forRoot(options: PermissionModuleOptions = {}): DynamicModule {
    return {
      module: PermissionModule,
      imports: [
        TypeOrmModule.forFeature([IamPermissionEntity, IamRolePermissionEntity, IamRoleDataRuleEntity, IamPolicyVersionEntity]),
      ],
      controllers: [PermissionController],
      providers: [
        IamPermissionRepository,
        PermissionService,
        PermissionSyncService,
        AuthzSnapshotService,
        RoleDataRuleService,
        ...(options.providers ?? []),
      ],
      exports: [PermissionService, AuthzSnapshotService, RoleDataRuleService],
    }
  }
}
