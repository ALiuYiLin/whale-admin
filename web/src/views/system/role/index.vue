<template>
  <DynamicTable
    row-key="id"
    header-title="角色管理"
    title-tooltip="超级管理员默认拥有所有资源访问权限且不支持修改"
    :data-request="Api.systemRole.roleList"
    :columns="columns"
    bordered
    size="small"
  >
    <template #toolbar>
      <a-button type="primary" :disabled="!$auth('system:role:create')" @click="openMenuModal({})">
        新增
      </a-button>
    </template>
  </DynamicTable>
</template>

<script lang="ts" setup>
  import { baseColumns, type TableListItem, type TableColumnItem } from './columns';
  import { roleSchemas } from './formSchemas';
  import { useTable } from '@/components/core/dynamic-table';
  import { useFormModal } from '@/hooks/useModal/';
  import Api from '@/api/';

  defineOptions({
    name: 'SystemPermissionRole',
  });

  const [DynamicTable, dynamicTableInstance] = useTable();

  const [showModal] = useFormModal();

  const buildPermissionTree = (permissions: API.PermissionEntity[]) => {
    const groups = new Map<string, API.PermissionEntity[]>();
    for (const permission of permissions) {
      const group = permission.code.split(':')[0] || 'system';
      const list = groups.get(group) ?? [];
      list.push(permission);
      groups.set(group, list);
    }

    return [...groups.entries()].map(([group, list]) => ({
      code: `group:${group}`,
      name: group,
      children: list.map(permission => ({
        code: permission.code,
        name: permission.name || permission.code,
      })),
    }));
  };

  /**
   * @description 打开新增/编辑弹窗
   */
  const openMenuModal = async (record: Partial<TableListItem>) => {
    const permissionList = await Api.systemPermission.permissionList();
    const permissionCodes = new Set(permissionList.map(item => item.code));
    const permissionTreeData = buildPermissionTree(permissionList);

    const [formRef] = await showModal({
      modalProps: {
        title: `${record.id ? '编辑' : '新增'}角色`,
        width: '50%',
        onFinish: async (values) => {
          record.id && (values.roleId = record.id);
          const codesRef = formRef?.compRefMap.get('codes')!;
          const checked = [
            ...(codesRef?.halfCheckedKeys ?? []),
            ...(codesRef?.checkedKeys ?? []),
          ];
          const codes = checked.filter(code => permissionCodes.has(code));
          const params = { ...values, codes };

          if (record.id) {
            await Api.systemRole.roleUpdate({ id: record.id }, params);
          } else {
            await Api.systemRole.roleCreate(params);
          }

          dynamicTableInstance?.reload();
        },
      },
      formProps: {
        labelWidth: 100,
        schemas: roleSchemas,
      },
    });

    formRef?.updateSchema([
      {
        field: 'codes',
        componentProps: { treeData: permissionTreeData },
      },
    ]);

    if (record.id) {
      const roleInfo = await Api.systemRole.roleInfo({ id: record.id });
      formRef?.setFieldsValue({
        ...record,
        parentId: roleInfo.parentId ?? undefined,
        codes: roleInfo.permissionCodes ?? [],
      });
    }
  };
  const delRowConfirm = async (record: TableListItem) => {
    await Api.systemRole.roleDelete({ id: record.id });
    dynamicTableInstance?.reload();
  };

  const columns: TableColumnItem[] = [
    ...baseColumns,
    {
      title: '操作',
      width: 130,
      dataIndex: 'ACTION',
      hideInSearch: true,
      fixed: 'right',
      actions: ({ record }) => [
        {
          label: '编辑',
          auth: {
            perm: 'system:role:update',
            effect: 'disable',
          },
          onClick: () => {
            openMenuModal(record);
          },
        },
        {
          label: '删除',
          auth: 'system:role:delete',
          popConfirm: {
            title: '你确定要删除吗？',
            placement: 'left',
            onConfirm: () => delRowConfirm(record),
          },
        },
      ],
    },
  ];
</script>
