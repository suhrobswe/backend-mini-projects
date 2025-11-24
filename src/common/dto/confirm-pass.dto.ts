import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  IsStrongPassword,
} from 'class-validator';

export class ConfirmForgotPasswordDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'Foydalanuvchi emaili',
  })
  @IsEmail({}, { message: 'email addres format incorrect' })
  email: string;

  @ApiProperty({
    example: 'StrongPass123!',
    description: 'Yangi parol',
  })
  @IsString()
  @IsNotEmpty({ message: 'Password is not empty' })
  @IsStrongPassword(
    {},
    {
      message: 'password is not StrongPass123!',
    },
  )
  newPassword: string;
}
