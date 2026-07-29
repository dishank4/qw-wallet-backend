import { Router } from 'express';
import { validate } from '../../middlewares/request-validate.middleware.js';
import userController from './user.controller.js';
import {
  createUserSchema,
  fineUserByEmailSchema,
  publicIdentifierSchema,
  userIdParamSchema,
} from './user.validation.js';

const userRouter = Router();

userRouter.post('api/user', validate(createUserSchema), userController.create);
userRouter.post('api/userByEmail', validate(fineUserByEmailSchema), userController.findByEmail);
userRouter.get('api/userById/:id', validate(userIdParamSchema, 'params'), userController.findById);
userRouter.get('api/users', userController.list);
userRouter.get(
  'api/generatePublicIdentifier/:id',
  validate(userIdParamSchema, 'params'),
  userController.generatePI,
);
userRouter.post(
  'api/users/by-public-identifier',
  validate(publicIdentifierSchema),
  userController.getUserByPI,
);

export default userRouter;
