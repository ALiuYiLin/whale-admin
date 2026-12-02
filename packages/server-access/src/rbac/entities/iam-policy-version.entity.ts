import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('iam_policy_version')
export class IamPolicyVersionEntity {
  @PrimaryColumn()
  id: number

  @Column({ type: 'bigint', default: 1 })
  version: number
}
