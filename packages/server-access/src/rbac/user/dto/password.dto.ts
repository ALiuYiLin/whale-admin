import { ApiProperty } from '@nestjs/swagger'
import { Matches } from 'class-validator'

export class UserPasswordDto {
  @ApiProperty({ description: '更改后的密码' })
  @Matches(/^\S*(?=\S{6})(?=\S*\d)(?=\S*[A-Z])\S*$/i, {
    message: '密码格式不正确',
  })
  password: string
}
