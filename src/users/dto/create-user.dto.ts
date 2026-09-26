import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'Dola' })
  @IsString()
  @MinLength(2)
  name: string;

  @ApiProperty({ example: 'dola@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'strong-password' })
  @IsString()
  @MinLength(8)
  password: string;
}