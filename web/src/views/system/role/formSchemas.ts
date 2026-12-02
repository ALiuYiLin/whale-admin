import type { FormSchema } from '@/components/core/schema-form/';

export const roleSchemas: FormSchema<API.RoleDto>[] = [
  {
    field: 'name',
    component: 'Input',
    label: '角色名称',
    rules: [{ required: true, type: 'string' }],
    colProps: {
      span: 12,
    },
  },
  {
    field: 'value',
    component: 'Input',
    label: '角色值',
    rules: [{ required: true, type: 'string' }],
    colProps: {
      span: 12,
    },
  },
  {
    field: 'status',
    label: '状态',
    component: 'RadioGroup',
    defaultValue: 1,
    componentProps: {
      options: [
        { label: '启用', value: 1 },
        { label: '停用', value: 0 },
      ],
    },
  },
  {
    field: 'parentId',
    label: '父角色 ID',
    component: 'InputNumber',
    componentProps: {
      min: 1,
      style: { width: '100%' },
    },
  },
  {
    field: 'remark',
    component: 'InputTextArea',
    label: '备注',
  },
  {
    field: 'codes',
    component: 'Tree',
    label: '资源权限',
    componentProps: {
      checkable: true,
      vModelKey: 'checkedKeys',
      fieldNames: {
        title: 'name',
        key: 'code',
      },
      style: {
        height: '420px',
        paddingTop: '5px',
        overflow: 'auto',
        borderRadius: '6px',
        border: '1px solid #dcdfe6',
        resize: 'vertical',
      },
    },
  },
];
