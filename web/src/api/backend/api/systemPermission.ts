// @ts-ignore
/* eslint-disable */

/**
 * 该文件为 @umijs/openapi 插件自动生成，请勿随意修改。如需修改请通过配置 openapi.config.ts 进行定制化。
 * */

import { request, type RequestOptions } from '@/utils/request';

/** 获取 IAM 权限列表 GET /api/system/permissions */
export async function permissionList(options?: RequestOptions) {
  return request<API.PermissionEntity[]>('/api/system/permissions', {
    method: 'GET',
    ...(options || {}),
  });
}
