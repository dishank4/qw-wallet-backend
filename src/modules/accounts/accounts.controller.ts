import { Request, Response } from 'express';
import { prisma } from '../../common/database/prisma.js';
import { AppResponse } from '../../common/Response/app-response.js';
import { ILoadMoneyRequest } from './accounts.interface.js';
import { AccountsRepository } from './accounts.repository.js';
import { AccountsService } from './accounts.service.js';

const repository = new AccountsRepository(prisma);
const service = new AccountsService(repository);

export class AccountsController {
  constructor(private readonly service: AccountsService) {}

  createBankAccount = async (req: Request, res: Response) => {
    const userId = Number(req.params.userId);
    const account = await this.service.createBankAccount(userId);
    return res.status(201).json(AppResponse.success(201, account));
  };

  loadMoney = async (req: Request, res: Response) => {
    console.log('body', req.body);
    const userId = Number(req.params.userId);
    const request = req.body as ILoadMoneyRequest;

    const transaction = await this.service.loadMoney(userId, request.amount);
    return res.status(201).json(AppResponse.success(201, transaction));
  };

  getAccounts = async (req: Request, res: Response) => {
    const userId = Number(req.params.userId);
    const accounts = await this.service.getAccounts(userId);
    return res.status(200).json(AppResponse.success(200, accounts));
  };
}

export default new AccountsController(service);
