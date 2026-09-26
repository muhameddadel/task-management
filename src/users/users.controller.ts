import {
	Body,
	Controller,
	Get,
	NotFoundException,
	Param,
	Patch,
	Post,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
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
	@Patch(':id')
	@ApiOkResponse({ description: 'User updated successfully' })
	async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
		const user = await this.usersService.update(id, updateUserDto);

		if (!user) {
			throw new NotFoundException('User not found');
		}

		return user;
	}
}
