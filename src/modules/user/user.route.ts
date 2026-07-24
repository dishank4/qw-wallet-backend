import { Router } from 'express';
import { validate } from '../../middlewares/request-validate.middleware.js';
import userController from './user.controller.js';
import { createUserSchema, fineUserByEmailSchema } from './user.validation.js';

const userRouter = Router();

userRouter.post('/user', validate(createUserSchema), userController.create);
userRouter.post('/userByEmail', validate(fineUserByEmailSchema), userController.findByEmail);
userRouter.get('/userById/:id', userController.findById);
userRouter.get('/users', userController.list);
userRouter.get('/generatePublicIdentifier/:id', userController.generatePI);

export default userRouter;
