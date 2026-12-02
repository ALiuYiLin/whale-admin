import type { ObjectLiteral, Repository } from 'typeorm'

/**
 * 业务仓储基类：扩展包只继承这个类，不直接依赖具体数据库驱动。
 */
export abstract class BaseRepository<E extends ObjectLiteral> {
  protected constructor(protected readonly repository: Repository<E>) {}

  protected get repo(): Repository<E> {
    return this.repository
  }

  async findById(id: number): Promise<E | null> {
    return this.repository.findOneBy({ id } as any)
  }
}

export interface MigrationDefinition {
  id: string
  up: string
  down?: string
}

export interface DatabaseAdapter {
  name: 'mysql' | 'postgres' | 'redis'
}

export const DATABASE_ADAPTER = Symbol('WHALE_DATABASE_ADAPTER')

export * from './entities/base.entity'
export * from './constraints/entity-exist.constraint'
export * from './constraints/unique.constraint'
