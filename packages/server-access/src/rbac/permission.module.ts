import { Global, Module, type DynamicModule, type Provider } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { PermissionController } from './controllers/permission.controller'
import { IamPermissionEntity } from './entities/iam-permission.entity'
import { IamRolePermissionEntity } from './entities/iam-role-permission.entity'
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
        TypeOrmModule.forFeature([IamPermissionEntity, IamRolePermissionEntity]),
      ],
      controllers: [PermissionController],
      providers: [
        IamPermissionRepository,
        PermissionService,
        PermissionSyncService,
        ...(options.providers ?? []),
      ],
      exports: [PermissionService],
    }
  }
}
