import { Router } from 'express';
import { validateRefreshToken } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/request-validate.middleware.js';
import authController from './auth.controller.js';
import { loginSchema, refreshTokenSchema } from './auth.validation.js';

const authRouter = Router();

authRouter.post('/login', validate(loginSchema), authController.login);
authRouter.post(
  '/refresh-token',
  validate(refreshTokenSchema),
  validateRefreshToken,
  authController.refreshToken,
);
authRouter.post(
  '/logout',
  validate(refreshTokenSchema),
  validateRefreshToken,
  authController.logout,
);

export default authRouter;
