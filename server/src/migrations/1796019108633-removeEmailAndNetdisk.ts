import { MigrationInterface, QueryRunner } from 'typeorm'

/** 移除邮件工具与网盘管理模块后，清理对应的菜单与角色关联 */
const LEGACY_MENU_IDS = [49, 50, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127]
const MENU_CONDITION = `id IN (${LEGACY_MENU_IDS.join(', ')}) OR path LIKE '/tool/email%' OR path LIKE 'netdisk%' OR permission LIKE 'netdisk:%' OR permission LIKE 'system:tools:email%'`
const JOINED_CONDITION = `m.${MENU_CONDITION.replaceAll(' OR ', ' OR m.')}`

export class RemoveEmailAndNetdisk1796019108633 implements MigrationInterface {
  name = 'RemoveEmailAndNetdisk1796019108633'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE rm FROM sys_role_menus rm JOIN sys_menu m ON m.id = rm.menu_id WHERE ${JOINED_CONDITION}`,
    )
    await queryRunner.query(`DELETE FROM sys_menu WHERE ${MENU_CONDITION}`)
  }

  public async down(): Promise<void> {}
}
