-- 权限目录精简：中文名称、说明，移除派生分组与 audience/source
ALTER TABLE `iam_permission`
  ADD COLUMN `description` varchar(255) NOT NULL DEFAULT '' AFTER `name`;

UPDATE `iam_permission`
SET `name` = CASE `code`
  WHEN 'system:user:list' THEN '用户列表'
  WHEN 'system:user:create' THEN '新增用户'
  WHEN 'system:user:update' THEN '修改用户'
  WHEN 'system:user:delete' THEN '删除用户'
  WHEN 'system:user:read' THEN '用户详情'
  WHEN 'system:user:password' THEN '修改用户密码'
  WHEN 'system:role:list' THEN '角色列表'
  WHEN 'system:role:create' THEN '新增角色'
  WHEN 'system:role:update' THEN '修改角色'
  WHEN 'system:role:delete' THEN '删除角色'
  WHEN 'system:role:read' THEN '角色详情'
  WHEN 'system:menu:list' THEN '菜单列表'
  WHEN 'system:menu:create' THEN '新增菜单'
  WHEN 'system:menu:update' THEN '修改菜单'
  WHEN 'system:menu:delete' THEN '删除菜单'
  WHEN 'system:menu:read' THEN '菜单详情'
  WHEN 'system:dept:list' THEN '部门列表'
  WHEN 'system:dept:create' THEN '新增部门'
  WHEN 'system:dept:update' THEN '修改部门'
  WHEN 'system:dept:delete' THEN '删除部门'
  WHEN 'system:dept:read' THEN '部门详情'
  WHEN 'system:dict-type:list' THEN '字典类型列表'
  WHEN 'system:dict-type:create' THEN '新增字典类型'
  WHEN 'system:dict-type:update' THEN '修改字典类型'
  WHEN 'system:dict-type:delete' THEN '删除字典类型'
  WHEN 'system:dict-type:info' THEN '字典类型详情'
  WHEN 'system:dict-item:list' THEN '字典项列表'
  WHEN 'system:dict-item:create' THEN '新增字典项'
  WHEN 'system:dict-item:update' THEN '修改字典项'
  WHEN 'system:dict-item:delete' THEN '删除字典项'
  WHEN 'system:dict-item:info' THEN '字典项详情'
  WHEN 'system:param-config:list' THEN '参数配置列表'
  WHEN 'system:param-config:create' THEN '新增参数配置'
  WHEN 'system:param-config:update' THEN '修改参数配置'
  WHEN 'system:param-config:delete' THEN '删除参数配置'
  WHEN 'system:param-config:read' THEN '参数配置详情'
  WHEN 'system:log:login:list' THEN '登录日志列表'
  WHEN 'app:health:network' THEN '健康检查-网络'
  WHEN 'app:health: database' THEN '健康检查-数据库'
  WHEN 'extension:todo:list' THEN 'Todo 列表'
  WHEN 'extension:todo:create' THEN '新增 Todo'
  WHEN 'extension:todo:update' THEN '更新 Todo'
  WHEN 'extension:todo:delete' THEN '删除 Todo'
  ELSE `name`
END;

UPDATE `iam_permission`
SET `description` = CONCAT(`name`, '权限')
WHERE `description` = '';

ALTER TABLE `iam_permission`
  DROP COLUMN `group_name`,
  DROP COLUMN `audience`,
  DROP COLUMN `source`;
