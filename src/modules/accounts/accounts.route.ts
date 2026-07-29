import { Router } from 'express';
import { validate } from '../../middlewares/request-validate.middleware.js';
import accountsController from './accounts.controller.js';
import { loadMoneySchema, userIdParamSchema } from './accounts.validation.js';

const accountsRouter = Router();

accountsRouter.post(
  'api/accounts/bank/:userId',
  validate(userIdParamSchema, 'params'),
  accountsController.createBankAccount,
);
accountsRouter.post(
  'api/accounts/load-money/:userId',
  validate(userIdParamSchema, 'params'),
  validate(loadMoneySchema),
  accountsController.loadMoney,
);
accountsRouter.get(
  'api/accounts/:userId',
  validate(userIdParamSchema, 'params'),
  accountsController.getAccounts,
);

export default accountsRouter;
