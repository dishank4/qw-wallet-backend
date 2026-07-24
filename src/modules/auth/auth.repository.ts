import type { Sessions, Users } from '../../generated/prisma/index.js';
import { PrismaClient } from '../../generated/prisma/index.js';

export class AuthRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async getUserByEmail(email: string): Promise<Users | null> {
    return await this.prisma.users.findUnique({
      where: {
        email,
      },
    });
  }

  async createSession(
    userId: number,
    refreshTokenHash: string,
    expiresAt: Date,
  ): Promise<Sessions> {
    return await this.prisma.sessions.create({
      data: {
        userId,
        refreshToken: refreshTokenHash,
        expiresAt,
      },
    });
  }

  async getSessionById(id: number): Promise<Sessions | null> {
    return await this.prisma.sessions.findUnique({
      where: {
        id,
      },
    });
  }

  async deleteSessionById(id: number): Promise<Sessions> {
    return await this.prisma.sessions.delete({
      where: {
        id,
      },
    });
  }

  async updateSessionRefreshToken(
    id: number,
    refreshTokenHash: string,
    expiresAt: Date,
  ): Promise<Sessions> {
    return await this.prisma.sessions.update({
      where: {
        id,
      },
      data: {
        refreshToken: refreshTokenHash,
        expiresAt,
      },
    });
  }
}
