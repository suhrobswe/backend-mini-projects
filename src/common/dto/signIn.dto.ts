import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class SignInDto {
  @ApiProperty({
    example: 'suhrob',
    description: 'users username',
  })
  @IsString()
  @IsNotEmpty()
  login: string;

  @ApiProperty({
    example: 'Suhrob1222!',
    description: 'users strong password',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}
