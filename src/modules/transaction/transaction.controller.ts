import { Request, Response } from 'express';
import { AppResponse } from '../../common/Response/app-response.js';
import { prisma } from '../../common/database/prisma.js';
import { IDepositCashRequest, ITransferRequest } from './transaction.interface.js';
import { TransactionRepository } from './transaction.repository.js';
import { TransactionService } from './transaction.service.js';

const repository = new TransactionRepository(prisma);
const service = new TransactionService(repository);

export class TransactionController {
  constructor(private readonly service: TransactionService) {}

  transfer = async (req: Request, res: Response) => {
    const userId = Number(req.params.userId);
    const request = req.body as ITransferRequest;
    const transaction = await this.service.transfer(
      userId,
      request.recipientPublicIdentifier,
      request.amount,
    );
    return res.status(201).json(AppResponse.success(201, transaction));
  };

  depositCash = async (req: Request, res: Response) => {
    const userId = Number(req.params.userId);
    const request = req.body as IDepositCashRequest;
    const account = await this.service.depositCash(userId, request.amount);
    return res.status(200).json(AppResponse.success(200, account));
  };

  getTransactions = async (req: Request, res: Response) => {
    const userId = Number(req.params.userId);
    const transactions = await this.service.getTransactions(userId);
    return res.status(200).json(AppResponse.success(200, transactions));
  };

  getLedgerEntries = async (req: Request, res: Response) => {
    const userId = Number(req.params.userId);
    const ledger = await this.service.getLedger(userId);
    return res.status(200).json(AppResponse.success(200, ledger));
  };
}

export default new TransactionController(service);
