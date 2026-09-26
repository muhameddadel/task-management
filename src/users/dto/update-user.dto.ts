import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateUserDto {
	@ApiPropertyOptional({ example: 'Dola' })
	@IsOptional()
	@IsString()
	@MinLength(2)
	name?: string;

	@ApiPropertyOptional({ example: 'dola@example.com' })
	@IsOptional()
	@IsEmail()
	email?: string;

	@ApiPropertyOptional({ example: 'strong-password' })
	@IsOptional()
	@IsString()
	@MinLength(8)
	password?: string;
}