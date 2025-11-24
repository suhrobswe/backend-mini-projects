import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsStrongPassword,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { AccessRoles } from 'src/common/enum/roles.enum';

export class CreateAdminDto {
  @ApiProperty({
    example: 'admin123',
    description: 'Unique username for admin',
  })
  @IsString()
  @IsNotEmpty()
  login: string;

  @ApiProperty({
    example: 'StrongPassword!123',
    description:
      'Password for admin (must contain uppercase, lowercase, number, and special character)',
  })
  @IsStrongPassword()
  @IsNotEmpty()
  password: string;

  @ApiProperty({
    example: true,
    description: 'Status of admin (active or not)',
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({
    enum: AccessRoles,
    example: AccessRoles.ADMIN,
    description: 'Role of the admin',
    required: false,
  })
  @IsEnum(AccessRoles)
  @IsOptional()
  role?: AccessRoles;

  @ApiProperty({
    example: 'ssuhrobabdurazzoqov@gmail.com',
    description: 'email for suhrob',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
