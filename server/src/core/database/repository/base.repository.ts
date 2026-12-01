import type { ObjectLiteral, Repository } from 'typeorm'

/**
 * 基础仓储：封装 Repository，业务 Repository 继承后只暴露领域方法。
 * 目前采用渐进式接入，已有 Service 仍可直接使用 TypeORM Repository。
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
