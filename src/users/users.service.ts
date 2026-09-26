import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Model } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { User, UserDocument } from './users.schema.js';

@Injectable()
export class UsersService {
	constructor(
		@InjectModel(User.name) private readonly userModel: Model<UserDocument>,
	) {}

	async create(createUserDto: CreateUserDto) {
		const password = await bcrypt.hash(createUserDto.password, 12);

		try {
			const user = await this.userModel.create({
				name: createUserDto.name,
				email: createUserDto.email,
				password,
			});

			return {
				id: user._id,
				name: user.name,
				email: user.email,
			};
		} catch (error) {
			if (error instanceof Error && 'code' in error && error.code === 11000) {
				throw new ConflictException('Name or email is already in use');
			}

			throw error;
		}
	}

	async findAll() {
		const users = await this.userModel.find().sort({ createdAt: -1 }).lean();

		return users.map((user) => ({
			id: user._id,
			name: user.name,
			email: user.email,
		}));
	}

    async findById(id: string): Promise<User | null> {
        return this.userModel.findById(id).exec();
    }

	async update(id: string, updateUserDto: UpdateUserDto) {
		const updateFields: Partial<User> = {};

		if (updateUserDto.name !== undefined) {
			updateFields.name = updateUserDto.name;
		}
		if (updateUserDto.email !== undefined) {
			updateFields.email = updateUserDto.email;
		}
		if (updateUserDto.password !== undefined) {
			updateFields.password = await bcrypt.hash(updateUserDto.password, 12);
		}

		try {
			const updatedUser = await this.userModel
				.findByIdAndUpdate(id, updateFields, {
					returnDocument: 'after',
					runValidators: true,
				})
				.select('_id name email')
				.exec();

			if (!updatedUser) {
				return null;
			}

			return {
				id: updatedUser._id,
				name: updatedUser.name,
				email: updatedUser.email,
			};
		} catch (error) {
			if (error instanceof Error && 'code' in error && error.code === 11000) {
				throw new ConflictException('Name or email is already in use');
			}

			throw error;
		}
	}
}
