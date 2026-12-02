-- 权限码成为唯一授权标识，移除派生的 resource/action
ALTER TABLE `iam_permission`
  DROP COLUMN `resource`,
  DROP COLUMN `action`;
