import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../common/errors/app-error.js';

const JWT_SECRET = process.env.JWT_SECRET!;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;

if (!JWT_SECRET || !JWT_REFRESH_SECRET) {
  throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must be defined in environment variables');
}

export interface AuthenticatedRequest extends Request {
  userId?: number;
}

export interface RefreshAuthenticatedRequest extends Request {
  sessionId?: number;
  refreshToken?: string;
}

export function authenticate(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith('Bearer ') || !authorization.split(' ')[1]) {
    throw new AppError(401, 'Authorization header missing or malformed', [
      { field: 'authorization', message: 'Authorization header missing or malformed' },
    ]);
  }

  const token = authorization.split(' ')[1]!;

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (typeof decoded !== 'object' || decoded === null || typeof decoded.userId !== 'number') {
      throw new AppError(401, 'Invalid access token', [
        { field: 'authorization', message: 'Invalid access token' },
      ]);
    }

    req.userId = decoded.userId;
    next();
  } catch {
    throw new AppError(401, 'Invalid or expired access token', [
      { field: 'authorization', message: 'Invalid or expired access token' },
    ]);
  }
}

export function validateRefreshToken(
  req: RefreshAuthenticatedRequest,
  _res: Response,
  next: NextFunction,
) {
  const refreshToken = req.body?.refreshToken;

  if (!refreshToken || typeof refreshToken !== 'string') {
    throw new AppError(400, 'Refresh token is required', [
      { field: 'refreshToken', message: 'Refresh token is required' },
    ]);
  }

  try {
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);

    if (typeof decoded !== 'object' || decoded === null || typeof decoded.sessionId !== 'number') {
      throw new AppError(401, 'Invalid refresh token', [
        { field: 'refreshToken', message: 'Invalid refresh token' },
      ]);
    }

    req.sessionId = decoded.sessionId;
    req.refreshToken = refreshToken;
    next();
  } catch {
    throw new AppError(401, 'Invalid or expired refresh token', [
      { field: 'refreshToken', message: 'Invalid or expired refresh token' },
    ]);
  }
}
