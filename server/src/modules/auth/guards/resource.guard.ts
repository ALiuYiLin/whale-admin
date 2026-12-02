import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { PUBLIC_KEY, RESOURCE_KEY, Roles } from '@whale-admin/server-access'

import { ErrorEnum } from '@whale-admin/server-common/constants/error-code.constant'

import { BusinessException } from '@whale-admin/server-common/exceptions/biz.exception'

import { FastifyRequest } from 'fastify'

import { isArray, isEmpty, isNil } from 'lodash'

import { DataSource, In, Repository } from 'typeorm'
import { ResourceObject } from '~/modules/auth/decorators/resource.decorator'

@Injectable()
export class ResourceGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<any> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ])

    const request = context.switchToHttp().getRequest<FastifyRequest>()
    if (isPublic)
      return true

    const { user } = request

    if (!user)
      return false

    // 如果是检查资源所属，且不是超级管理员，还需要进一步判断是否是自己的数据
    const { entity, condition } = this.reflector.get<ResourceObject>(
      RESOURCE_KEY,
      context.getHandler(),
    ) ?? { entity: null, condition: null }

    // roles 由 JwtStrategy / RbacGuard 写成数据库中的当前角色。缺失时按非管理员处理。
    if (entity && !user.roles?.includes(Roles.ADMIN)) {
      const repo: Repository<any> = this.dataSource.getRepository(entity)

      /**
       * 获取请求中的 items (ids) 验证数据拥有者
       * @param request
       */
      const getRequestItems = (request?: FastifyRequest): number[] => {
        const { params = {}, body = {}, query = {} } = (request ?? {}) as any
        const id = params.id ?? body.id ?? query.id

        if (id)
          return [id]

        const { items } = body
        return !isNil(items) && isArray(items) ? items : []
      }

      const items = getRequestItems(request)
      if (isEmpty(items))
        throw new BusinessException(ErrorEnum.REQUESTED_RESOURCE_NOT_FOUND)

      if (condition)
        return condition(repo, items, user)

      const recordQuery = {
        where: {
          id: In(items),
          user: { id: user.uid },
        },
        relations: ['user'],
      }

      const records = await repo.find(recordQuery)

      if (isEmpty(records))
        throw new BusinessException(ErrorEnum.REQUESTED_RESOURCE_NOT_FOUND)
    }

    return true
  }
}
