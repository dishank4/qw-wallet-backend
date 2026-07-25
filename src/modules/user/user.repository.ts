import { PrismaClient, Users } from '../../generated/prisma/index.js';
import { ICreateUserRequest } from './user.interfce.js';

export class UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async getByEmail(email: string): Promise<Users | null> {
    return await this.prisma.users.findUnique({
      where: {
        email,
      },
    });
  }

  async create(request: ICreateUserRequest, passwordHash: string): Promise<Users> {
    return await this.prisma.users.create({
      data: {
        email: request.email,
        phoneNumber: request.phoneNumber || null,
        passwordHash,
        firstName: request.firstName,
        lastName: request.lastName,
      },
    });
  }

  async getUserList(): Promise<Omit<Users, 'passwordHash' | 'publicIdentifier'>[]> {
    return await this.prisma.users.findMany({
      select: {
        id: true,
        email: true,
        phoneNumber: true,
        firstName: true,
        lastName: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async getUserById(id: number): Promise<Users | null> {
    return await this.prisma.users.findUnique({
      where: { id: id },
    });
  }

  async generateUserQR(id: number, publicIdentifier: string): Promise<Users | null> {
    return await this.prisma.users.update({
      where: { id: id },
      data: { publicIdentifier: publicIdentifier },
    });
  }

  async getUserBypblucIdentifier(publicIdentifier: string): Promise<Users | null> {
    return await this.prisma.users.findUnique({
      where: { publicIdentifier },
    });
  }
}
