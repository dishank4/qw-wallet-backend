import crypto from 'crypto';
import { Prisma, PrismaClient } from '../../generated/prisma/index.js';

export class TransactionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async getWalletAccountByUserId(userId: number) {
    return this.prisma.accounts.findUnique({
      where: {
        userId_accountType: {
          userId,
          accountType: 'WALLET',
        },
      },
    });
  }

  async getWalletAccountByPublicIdentifier(publicIdentifier: string) {
    return this.prisma.accounts.findFirst({
      where: {
        user: {
          publicIdentifier,
        },
        accountType: 'WALLET',
      },
    });
  }

  async getBankAccountByUserId(userId: number) {
    return this.prisma.accounts.findUnique({
      where: {
        userId_accountType: {
          userId,
          accountType: 'BANK',
        },
      },
    });
  }

  async updateAccountBalance(accountId: number, balance: Prisma.Decimal) {
    return this.prisma.accounts.update({
      where: { id: accountId },
      data: { balance },
    });
  }

  async getTransactionsByUser(userId: number) {
    const userAccounts = await this.prisma.accounts.findMany({
      where: { userId },
      select: { id: true },
    });

    const accountIds = userAccounts.map((account) => account.id);
    if (accountIds.length === 0) {
      return [];
    }

    return this.prisma.transactions.findMany({
      where: {
        OR: [{ fromAccountId: { in: accountIds } }, { toAccountId: { in: accountIds } }],
      },
      orderBy: { createdAt: 'desc' },
      include: {
        fromAccount: {
          include: {
            user: true,
          },
        },
        toAccount: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  async getLedgerEntriesByUser(userId: number) {
    return this.prisma.ledgerEntries.findMany({
      where: { account: { userId } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async transferBetweenWallets(params: {
    senderAccountId: number;
    receiverAccountId: number;
    senderBalance: Prisma.Decimal;
    receiverBalance: Prisma.Decimal;
    amount: Prisma.Decimal;
    initiatedByUserId: number;
    description?: string | null;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const updatedSender = await tx.accounts.update({
        where: { id: params.senderAccountId },
        data: { balance: params.senderBalance.sub(params.amount) },
      });

      const updatedReceiver = await tx.accounts.update({
        where: { id: params.receiverAccountId },
        data: { balance: params.receiverBalance.add(params.amount) },
      });

      const transaction = await tx.transactions.create({
        data: {
          referenceNo: crypto.randomUUID(),
          type: 'SEND_MONEY',
          status: 'SUCCESS',
          amount: params.amount,
          fromAccountId: updatedSender.id,
          toAccountId: updatedReceiver.id,
          initiatedByUserId: params.initiatedByUserId,
          description: params.description ?? null,
          completedAt: new Date(),
        },
      });

      await tx.ledgerEntries.createMany({
        data: [
          {
            transactionId: transaction.id,
            accountId: updatedSender.id,
            entryType: 'DEBIT',
            amount: params.amount,
            balanceBefore: params.senderBalance,
            balanceAfter: updatedSender.balance,
          },
          {
            transactionId: transaction.id,
            accountId: updatedReceiver.id,
            entryType: 'CREDIT',
            amount: params.amount,
            balanceBefore: params.receiverBalance,
            balanceAfter: updatedReceiver.balance,
          },
        ],
      });

      return transaction;
    });
  }
}
