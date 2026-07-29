import { Router } from 'express';
import { validate } from '../../middlewares/request-validate.middleware.js';
import transactionController from './transaction.controller.js';
import { depositCashSchema, transferSchema, userIdParamSchema } from './transaction.validation.js';

const transactionRouter = Router();

transactionRouter.post(
  '/transactions/transfer/:userId',
  validate(userIdParamSchema, 'params'),
  validate(transferSchema),
  transactionController.transfer,
);
transactionRouter.post(
  'api/transactions/deposit/:userId',
  validate(userIdParamSchema, 'params'),
  validate(depositCashSchema),
  transactionController.depositCash,
);
transactionRouter.get(
  'api/transactions/:userId',
  validate(userIdParamSchema, 'params'),
  transactionController.getTransactions,
);
transactionRouter.get(
  'api/ledger/:userId',
  validate(userIdParamSchema, 'params'),
  transactionController.getLedgerEntries,
);

export default transactionRouter;
