import { Request, Response } from 'express';
import { prisma } from '../../common/database/prisma.js';
import { AppResponse } from '../../common/Response/app-response.js';
import type { RefreshAuthenticatedRequest } from '../../middlewares/auth.middleware.js';
import { ILoginRequest, IRefreshTokenRequest } from './auth.interface.js';
import { AuthRepository } from './auth.repository.js';
import { AuthService } from './auth.service.js';

export class AuthController {
  constructor(private readonly service: AuthService) {}

  login = async (req: Request, res: Response) => {
    const request = req.body as ILoginRequest;
    const tokens = await this.service.login(request);
    return res.status(200).json(AppResponse.success(200, tokens));
  };

  refreshToken = async (req: Request, res: Response) => {
    const request = req.body as IRefreshTokenRequest;
    const sessionId = (req as RefreshAuthenticatedRequest).sessionId;

    if (typeof sessionId !== 'number') {
      throw new Error('Refresh token validation middleware did not attach sessionId');
    }

    const tokens = await this.service.refreshToken(request.refreshToken, sessionId);
    return res.status(200).json(AppResponse.success(200, tokens));
  };

  logout = async (req: Request, res: Response) => {
    const sessionId = (req as RefreshAuthenticatedRequest).sessionId;

    if (typeof sessionId !== 'number') {
      throw new Error('Refresh token validation middleware did not attach sessionId');
    }

    await this.service.logout(sessionId);
    return res.status(200).json(AppResponse.success(200, null));
  };
}

const repository = new AuthRepository(prisma);
const service = new AuthService(repository);

export default new AuthController(service);
