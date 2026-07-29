import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { AppError } from '../../common/errors/app-error.js';
import { ICreateUserRequest, IUserResponse } from './user.interfce.js';
import { UserRepository } from './user.repository.js';

export class UserService {
  constructor(private readonly repository: UserRepository) {}

  async create(request: ICreateUserRequest): Promise<IUserResponse> {
    const existingUser = await this.repository.getByEmail(request.email);

    if (existingUser) {
      throw new AppError(409, 'Email already exists', [
        {
          field: 'email',
          message: 'Email already exists',
        },
      ]);
    }

    const passwordHashFromReq = await bcrypt.hash(request.password, 10);

    const user = await this.repository.create(request, passwordHashFromReq);
    const { passwordHash: _passwordHash, createdAt, updatedAt, ...userWithoutPasswordHash } = user;
    return {
      ...userWithoutPasswordHash,
      createdAt: createdAt.toString(),
      updatedAt: updatedAt.toString(),
    };
  }

  async getUserById(id: number): Promise<IUserResponse> {
    const user = await this.repository.getUserById(id);

    if (!user) {
      throw new AppError(404, 'user not found');
    }

    const { passwordHash: _passwordHash, createdAt, updatedAt, ...userWithoutPasswordHash } = user;
    return {
      ...userWithoutPasswordHash,
      createdAt: createdAt.toString(),
      updatedAt: updatedAt.toString(),
    };
  }

  async getUserByEmail(email: string): Promise<IUserResponse> {
    const user = await this.repository.getByEmail(email);

    if (!user) {
      throw new AppError(404, 'user not found');
    }

    const { passwordHash: _passwordHash, createdAt, updatedAt, ...userWithoutPasswordHash } = user;
    return {
      ...userWithoutPasswordHash,
      createdAt: createdAt.toString(),
      updatedAt: updatedAt.toString(),
    };
  }

  async getUserList(): Promise<IUserResponse[]> {
    const users = await this.repository.getUserList();

    if (users.length === 0) {
      throw new AppError(404, 'user not found');
    }

    return users;
  }

  async generatePublicIdentifier(id: number): Promise<IUserResponse> {
    const user = await this.repository.getUserById(id);

    if (!user) {
      throw new AppError(404, 'user not found');
    }

    if (user.publicIdentifier) {
      throw new AppError(409, 'Public identifier already exists');
    }

    const updatedUser = await this.repository.generateUserQR(id, crypto.randomUUID());
    if (!updatedUser) {
      throw new AppError(500, 'Unable to generate public identifier');
    }

    const {
      passwordHash: _passwordHash,
      createdAt,
      updatedAt,
      ...userWithoutPasswordHash
    } = updatedUser;
    return {
      ...userWithoutPasswordHash,
      createdAt: createdAt.toString(),
      updatedAt: updatedAt.toString(),
    };
  }

  async getUserByPublicIdentifier(publicIdentifier: string): Promise<IUserResponse> {
    const user = await this.repository.getUserByPublicIdentifier(publicIdentifier);
    if (!user) {
      throw new AppError(404, 'user not found');
    }

    const { passwordHash: _passwordHash, createdAt, updatedAt, ...userWithoutPasswordHash } = user;
    return {
      ...userWithoutPasswordHash,
      createdAt: createdAt.toString(),
      updatedAt: updatedAt.toString(),
    };
  }
}
