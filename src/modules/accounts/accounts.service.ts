import { AppError } from '../../common/errors/app-error.js';
import { Prisma } from '../../generated/prisma/index.js';
import { IAccountResponse } from './accounts.interface.js';
import { AccountsRepository } from './accounts.repository.js';

export class AccountsService {
  constructor(private readonly repository: AccountsRepository) {}

  async createBankAccount(userId: number): Promise<IAccountResponse> {
    const existingBank = await this.repository.getAccountByType(userId, 'BANK');

    if (existingBank) {
      throw new AppError(409, 'Bank account already exists');
    }

    const account = await this.repository.createBankAccount(userId);

    return {
      id: account.id,
      userId: account.userId,
      accountType: account.accountType,
      balance: account.balance.toString(),
      status: account.status,
      createdAt: account.createdAt.toISOString(),
      updatedAt: account.updatedAt.toISOString(),
    };
  }

  async loadMoney(userId: number, amount: string): Promise<ITransactionResponse> {
    const bankAccount = await this.repository.getAccountByType(userId, 'BANK');
    const walletAccount = await this.repository.getAccountByType(userId, 'WALLET');

    if (!bankAccount) {
      throw new AppError(404, 'Bank account not found');
    }

    if (!walletAccount) {
      throw new AppError(404, 'Wallet account not found');
    }

    const loadAmount = new Prisma.Decimal(amount);
    if (loadAmount.lte(new Prisma.Decimal(0))) {
      throw new AppError(400, 'Amount must be greater than zero');
    }

    if (bankAccount.balance.lt(loadAmount)) {
      throw new AppError(400, 'Insufficient bank balance');
    }

    const transaction = await this.repository.loadMoneyTransaction({
      bankAccountId: bankAccount.id,
      walletAccountId: walletAccount.id,
      bankBalance: bankAccount.balance,
      walletBalance: walletAccount.balance,
      amount: loadAmount,
      userId,
    });

    return {
      id: transaction.id,
      referenceNo: transaction.referenceNo,
      type: transaction.type,
      status: transaction.status,
      amount: transaction.amount.toString(),
      fromAccountId: transaction.fromAccountId,
      toAccountId: transaction.toAccountId,
      initiatedByUserId: transaction.initiatedByUserId,
      description: transaction.description,
      createdAt: transaction.createdAt.toISOString(),
      completedAt: transaction.completedAt?.toISOString() ?? null,
    };
  }

  async getAccounts(userId: number): Promise<IAccountResponse[]> {
    const accounts = await this.repository.getUserAccounts(userId);
    return accounts.map((account) => ({
      id: account.id,
      userId: account.userId,
      accountType: account.accountType,
      balance: account.balance.toString(),
      status: account.status,
      createdAt: account.createdAt.toISOString(),
      updatedAt: account.updatedAt.toISOString(),
    }));
  }
}
