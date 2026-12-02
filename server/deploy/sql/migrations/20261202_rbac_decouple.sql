-- RBAC 解耦：菜单只做导航，角色直接绑定资源权限
-- 适用：已有 nest_admin 数据库

SET FOREIGN_KEY_CHECKS = 0;

-- 1. 角色继承
ALTER TABLE `sys_role`
  ADD COLUMN `parent_id` int DEFAULT NULL AFTER `id`,
  ADD KEY `IDX_sys_role_parent` (`parent_id`);

-- 2. 权限资源化
ALTER TABLE `iam_permission`
  ADD COLUMN `resource` varchar(128) NOT NULL DEFAULT '' AFTER `code`,
  ADD COLUMN `action` varchar(64) NOT NULL DEFAULT '' AFTER `resource`,
  ADD COLUMN `status` varchar(16) NOT NULL DEFAULT 'active' AFTER `audience`;

UPDATE `iam_permission`
SET
  `resource` = SUBSTRING_INDEX(`code`, ':', 2),
  `action` = SUBSTRING_INDEX(`code`, ':', -1)
WHERE `resource` = '' OR `action` = '';

-- 3. 菜单权限一次性回填到角色权限
INSERT IGNORE INTO `iam_permission` (`code`, `name`, `group_name`, `audience`, `source`, `resource`, `action`, `status`)
SELECT DISTINCT
  TRIM(`permission`),
  TRIM(`permission`),
  'menu',
  'admin',
  'menu',
  SUBSTRING_INDEX(TRIM(`permission`), ':', 2),
  SUBSTRING_INDEX(TRIM(`permission`), ':', -1),
  'active'
FROM `sys_menu`
WHERE `permission` IS NOT NULL
  AND TRIM(`permission`) <> '';

INSERT IGNORE INTO `iam_role_permission` (`role_id`, `permission_id`)
SELECT DISTINCT rm.`role_id`, p.`id`
FROM `sys_role_menus` rm
JOIN `sys_menu` m ON m.`id` = rm.`menu_id`
JOIN `iam_permission` p ON p.`code` = TRIM(m.`permission`)
WHERE m.`permission` IS NOT NULL
  AND TRIM(m.`permission`) <> '';

-- 4. 菜单不再保存权限
ALTER TABLE `sys_menu` DROP COLUMN `permission`;

-- 5. 数据规则与策略版本
CREATE TABLE IF NOT EXISTS `iam_role_data_rule` (
  `id` int NOT NULL AUTO_INCREMENT,
  `role_id` int NOT NULL,
  `resource` varchar(128) NOT NULL,
  `action` varchar(64) NOT NULL,
  `scope` varchar(32) NOT NULL DEFAULT 'all',
  `cond` varchar(512) NOT NULL DEFAULT '',
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `UQ_iam_role_data_rule` (`role_id`, `resource`, `action`),
  CONSTRAINT `FK_iam_role_data_rule_role` FOREIGN KEY (`role_id`) REFERENCES `sys_role` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `iam_policy_version` (
  `id` int NOT NULL,
  `version` bigint NOT NULL DEFAULT 1,
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `iam_policy_version` (`id`, `version`)
VALUES (1, 1)
ON DUPLICATE KEY UPDATE `id` = VALUES(`id`);

SET FOREIGN_KEY_CHECKS = 1;
