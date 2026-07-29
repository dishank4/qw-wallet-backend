import { AppError } from '../../common/errors/app-error.js';
import { Prisma } from '../../generated/prisma/index.js';
import {
  IAccountResponse,
  ILedgerEntryResponse,
  ITransactionResponse,
} from '../accounts/accounts.interface.js';
import { TransactionRepository } from './transaction.repository.js';

export class TransactionService {
  constructor(private readonly repository: TransactionRepository) {}

  async transfer(
    userId: number,
    recipientPublicIdentifier: string,
    amount: string,
  ): Promise<ITransactionResponse> {
    const senderWallet = await this.repository.getWalletAccountByUserId(userId);
    if (!senderWallet) {
      throw new AppError(404, 'Sender wallet account not found');
    }

    const recipientWallet =
      await this.repository.getWalletAccountByPublicIdentifier(recipientPublicIdentifier);
    if (!recipientWallet) {
      throw new AppError(404, 'Recipient wallet not found');
    }

    if (recipientWallet.userId === userId) {
      throw new AppError(400, 'Cannot transfer to the same public identifier');
    }

    const transferAmount = new Prisma.Decimal(amount);
    if (transferAmount.lte(new Prisma.Decimal(0))) {
      throw new AppError(400, 'Amount must be greater than zero');
    }

    if (senderWallet.balance.lt(transferAmount)) {
      throw new AppError(400, 'Insufficient wallet balance');
    }

    const transaction = await this.repository.transferBetweenWallets({
      senderAccountId: senderWallet.id,
      receiverAccountId: recipientWallet.id,
      senderBalance: senderWallet.balance,
      receiverBalance: recipientWallet.balance,
      amount: transferAmount,
      initiatedByUserId: userId,
      description: `Transfer to ${recipientPublicIdentifier}`,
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

  async depositCash(userId: number, amount: string): Promise<IAccountResponse> {
    const bankAccount = await this.repository.getBankAccountByUserId(userId);
    if (!bankAccount) {
      throw new AppError(404, 'Bank account not found');
    }

    const depositAmount = new Prisma.Decimal(amount);
    if (depositAmount.lte(new Prisma.Decimal(0))) {
      throw new AppError(400, 'Amount must be greater than zero');
    }

    const updatedAccount = await this.repository.updateAccountBalance(
      bankAccount.id,
      bankAccount.balance.add(depositAmount),
    );

    return {
      id: updatedAccount.id,
      userId: updatedAccount.userId,
      accountType: updatedAccount.accountType,
      balance: updatedAccount.balance.toString(),
      status: updatedAccount.status,
      createdAt: updatedAccount.createdAt.toISOString(),
      updatedAt: updatedAccount.updatedAt.toISOString(),
    };
  }

  async getTransactions(userId: number): Promise<ITransactionResponse[]> {
    const transactions = await this.repository.getTransactionsByUser(userId);
    return transactions.map((transaction) => {
      const isRecipient = transaction.toAccount?.user?.id === userId;
      const type =
        transaction.type === 'SEND_MONEY' && isRecipient ? 'RECEIVE_MONEY' : transaction.type;

      return {
        id: transaction.id,
        referenceNo: transaction.referenceNo,
        type,
        status: transaction.status,
        amount: transaction.amount.toString(),
        fromAccountId: transaction.fromAccountId,
        toAccountId: transaction.toAccountId,
        initiatedByUserId: transaction.initiatedByUserId,
        description: transaction.description,
        createdAt: transaction.createdAt.toISOString(),
        completedAt: transaction.completedAt?.toISOString() ?? null,
        fromAccountUserId: transaction.fromAccount?.user?.id ?? null,
        toAccountUserId: transaction.toAccount?.user?.id ?? null,
        fromAccountPublicIdentifier: transaction.fromAccount?.user?.publicIdentifier ?? null,
        toAccountPublicIdentifier: transaction.toAccount?.user?.publicIdentifier ?? null,
        fromAccountFirstName: transaction.fromAccount?.user?.firstName ?? null,
        fromAccountLastName: transaction.fromAccount?.user?.lastName ?? null,
        toAccountFirstName: transaction.toAccount?.user?.firstName ?? null,
        toAccountLastName: transaction.toAccount?.user?.lastName ?? null,
      };
    });
  }

  async getLedger(userId: number): Promise<ILedgerEntryResponse[]> {
    const ledgerEntries = await this.repository.getLedgerEntriesByUser(userId);
    return ledgerEntries.map((entry) => ({
      id: entry.id,
      transactionId: entry.transactionId,
      accountId: entry.accountId,
      entryType: entry.entryType,
      amount: entry.amount.toString(),
      balanceBefore: entry.balanceBefore.toString(),
      balanceAfter: entry.balanceAfter.toString(),
      createdAt: entry.createdAt.toISOString(),
    }));
  }
}
