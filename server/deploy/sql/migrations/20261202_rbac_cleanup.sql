-- 清理 RBAC 解耦后的旧表和旧菜单数据
-- 先备份，再执行。

SET FOREIGN_KEY_CHECKS = 0;

-- 1. 旧 demo todo 数据迁移到扩展 todo（若存在）
INSERT INTO `ext_todo` (`title`, `completed`, `created_at`, `updated_at`)
SELECT t.`value`, t.`status` <> 0, t.`created_at`, t.`updated_at`
FROM `todo` t
WHERE NOT EXISTS (
  SELECT 1 FROM `ext_todo` e
  WHERE BINARY e.`title` = BINARY t.`value`
    AND e.`created_at` = t.`created_at`
);

-- 2. 旧权限菜单不再产生权限，删除 type=2 菜单及角色关联
DELETE rm
FROM `sys_role_menus` rm
JOIN `sys_menu` m ON m.`id` = rm.`menu_id`
WHERE m.`type` = 2;

DELETE FROM `sys_menu` WHERE `type` = 2;

-- 3. 菜单来源权限改为系统权限，保留历史授权关系
UPDATE `iam_permission`
SET `source` = 'system'
WHERE `source` = 'menu';

-- 4. 删除不再使用的旧表
DROP TABLE IF EXISTS `todo`;
DROP TABLE IF EXISTS `sys_dict`;

SET FOREIGN_KEY_CHECKS = 1;
