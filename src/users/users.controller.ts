import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('users')
@Controller('users')
export class UsersController {
	constructor(private readonly usersService: UsersService) {}

	@Post()
	@ApiCreatedResponse({ description: 'User created successfully' })
	create(@Body() createUserDto: CreateUserDto) {
		return this.usersService.create(createUserDto);
	}

	@Get()
	@ApiOkResponse({ description: 'Returns all users' })
	findAll() {
		return this.usersService.findAll();
	}

    @Get(':id')
    @ApiOkResponse({ description: 'Returns user by id' })
    findById(@Param('id') id: string) {
        return this.usersService.findById(id);
    }   
}
