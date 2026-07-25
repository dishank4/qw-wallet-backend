import bcrypt from 'bcrypt';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { AppError } from '../../common/errors/app-error.js';
import { IAuthTokensResponse, ILoginRequest } from './auth.interface.js';
import { AuthRepository } from './auth.repository.js';

const ACCESS_TOKEN_EXPIRES_IN = '10m';
const REFRESH_TOKEN_EXPIRES_IN = '30d';
const REFRESH_TOKEN_LIFETIME_MS = 1000 * 60 * 60 * 24 * 30;
const JWT_SECRET = process.env.JWT_SECRET!;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;

if (!JWT_SECRET || !JWT_REFRESH_SECRET) {
  throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must be defined in environment variables');
}

interface RefreshTokenPayload {
  sessionId: number;
}

export class AuthService {
  constructor(private readonly repository: AuthRepository) {}

  async login(request: ILoginRequest): Promise<IAuthTokensResponse> {
    const user = await this.repository.getUserByEmail(request.email);

    if (!user) {
      throw new AppError(401, 'Invalid email or password', [
        { field: 'email', message: 'Invalid email or password' },
      ]);
    }

    const isPasswordValid = await bcrypt.compare(request.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new AppError(401, 'Invalid email or password', [
        { field: 'password', message: 'Invalid email or password' },
      ]);
    }

    const accessToken = this.generateAccessToken(user.id);
    const refreshExpiresAt = new Date(Date.now() + REFRESH_TOKEN_LIFETIME_MS);
    const placeholderHash = await bcrypt.hash(crypto.randomUUID(), 10);
    const session = await this.repository.createSession(user.id, placeholderHash, refreshExpiresAt);

    const refreshToken = this.generateRefreshToken(session.id);
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await this.repository.updateSessionRefreshToken(session.id, refreshTokenHash, refreshExpiresAt);

    return {
      accessToken,
      refreshToken,
      expiresAt: refreshExpiresAt.toISOString(),
      firstName: user.firstName,
      publicIdentifier: user.publicIdentifier,
      id: user.id,
    };
  }

  async refreshToken(refreshToken: string, sessionId: number): Promise<IAuthTokensResponse> {
    const session = await this.repository.getSessionById(sessionId);

    if (!session) {
      throw new AppError(401, 'Invalid refresh token', [
        { field: 'refreshToken', message: 'Invalid refresh token' },
      ]);
    }

    if (session.expiresAt < new Date()) {
      throw new AppError(401, 'Refresh token expired', [
        { field: 'refreshToken', message: 'Refresh token expired' },
      ]);
    }

    const isRefreshTokenValid = await bcrypt.compare(refreshToken, session.refreshToken);

    if (!isRefreshTokenValid) {
      throw new AppError(401, 'Invalid refresh token', [
        { field: 'refreshToken', message: 'Invalid refresh token' },
      ]);
    }

    const accessToken = this.generateAccessToken(session.userId);
    const refreshExpiresAt = new Date(Date.now() + REFRESH_TOKEN_LIFETIME_MS);
    const nextRefreshToken = this.generateRefreshToken(session.id);
    const refreshTokenHash = await bcrypt.hash(nextRefreshToken, 10);

    await this.repository.updateSessionRefreshToken(session.id, refreshTokenHash, refreshExpiresAt);

    return {
      accessToken,
      refreshToken: nextRefreshToken,
      expiresAt: refreshExpiresAt.toISOString(),
    };
  }

  async logout(sessionId: number): Promise<void> {
    const session = await this.repository.getSessionById(sessionId);

    if (!session) {
      throw new AppError(401, 'Invalid refresh token', [
        { field: 'refreshToken', message: 'Invalid refresh token' },
      ]);
    }

    await this.repository.deleteSessionById(sessionId);
  }

  private generateAccessToken(userId: number): string {
    return jwt.sign({ userId }, JWT_SECRET, {
      expiresIn: ACCESS_TOKEN_EXPIRES_IN,
    });
  }

  private generateRefreshToken(sessionId: number): string {
    return jwt.sign({ sessionId }, JWT_REFRESH_SECRET, {
      expiresIn: REFRESH_TOKEN_EXPIRES_IN,
    });
  }

  private verifyRefreshToken(token: string): RefreshTokenPayload {
    const decoded = jwt.verify(token, JWT_REFRESH_SECRET);

    if (typeof decoded !== 'object' || decoded === null || typeof decoded.sessionId !== 'number') {
      throw new AppError(401, 'Invalid refresh token', [
        { field: 'refreshToken', message: 'Invalid refresh token' },
      ]);
    }

    return { sessionId: decoded.sessionId };
  }
}
