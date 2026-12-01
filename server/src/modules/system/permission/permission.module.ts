import { Global, Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import {
  IamPermissionEntity,
  IamPermissionRepository,
  IamRolePermissionEntity,
  PermissionService,
  PermissionSyncService,
} from '@whale-admin/server-rbac'

import { MenuEntity } from '~/modules/system/menu/entities/menu.entity'
import { RoleEntity } from '~/modules/system/role/entities/role.entity'

import { PermissionController } from './controllers/permission.controller'
import { permissionPortProviders } from './permission-port.providers'

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([
      IamPermissionEntity,
      IamRolePermissionEntity,
      MenuEntity,
      RoleEntity,
    ]),
  ],
  controllers: [PermissionController],
  providers: [
    IamPermissionRepository,
    PermissionService,
    PermissionSyncService,
    ...permissionPortProviders,
  ],
  exports: [PermissionService],
})
export class PermissionModule {}
