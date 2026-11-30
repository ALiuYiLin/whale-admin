import { ApiProperty } from '@nestjs/swagger'
import { IsString } from 'class-validator'

export class KickDto {
  @ApiProperty({ description: 'tokenId' })
  @IsString()
  tokenId: string
}
