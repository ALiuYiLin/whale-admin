import { Global, Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { MenuEntity } from '~/modules/system/menu/entities/menu.entity'
import { RoleEntity } from '~/modules/system/role/entities/role.entity'

import { PermissionController } from './controllers/permission.controller'
import { IamPermissionEntity } from './entities/iam-permission.entity'
import { IamRolePermissionEntity } from './entities/iam-role-permission.entity'
import { IamPermissionRepository } from './repositories/iam-permission.repository'
import { PermissionSyncService } from './services/permission-sync.service'
import { PermissionService } from './services/permission.service'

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
  ],
  exports: [PermissionService],
})
export class PermissionModule {}
