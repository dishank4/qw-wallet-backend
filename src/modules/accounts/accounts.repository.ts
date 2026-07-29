import crypto from 'crypto';
import {
  LedgerEntryType,
  Prisma,
  PrismaClient,
  TransactionStatus,
  TransactionType,
} from '../../generated/prisma/index.js';

export class AccountsRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async getUserById(userId: number) {
    return this.prisma.users.findUnique({ where: { id: userId } });
  }

  async createWalletAccount(userId: number) {
    return this.prisma.accounts.create({
      data: {
        userId,
        accountType: 'WALLET',
        balance: new Prisma.Decimal(0),
        status: 'ACTIVE',
      },
    });
  }

  async createBankAccount(userId: number) {
    return this.prisma.accounts.create({
      data: {
        userId,
        accountType: 'BANK',
        balance: new Prisma.Decimal(0),
        status: 'ACTIVE',
      },
    });
  }

  async getAccountByType(userId: number, accountType: 'BANK' | 'WALLET') {
    return this.prisma.accounts.findUnique({
      where: {
        userId_accountType: {
          userId,
          accountType,
        },
      },
    });
  }

  async getUserAccounts(userId: number) {
    return this.prisma.accounts.findMany({
      where: { userId },
      orderBy: { accountType: 'asc' },
    });
  }

  async updateAccountBalance(accountId: number, balance: Prisma.Decimal) {
    return this.prisma.accounts.update({
      where: { id: accountId },
      data: { balance },
    });
  }

  async createTransaction(data: {
    referenceNo: string;
    type: TransactionType;
    status: TransactionStatus;
    amount: Prisma.Decimal;
    fromAccountId: number;
    toAccountId: number;
    initiatedByUserId: number;
    description?: string | null;
  }) {
    return this.prisma.transactions.create({ data });
  }

  async createLedgerEntry(data: {
    transactionId: number;
    accountId: number;
    entryType: LedgerEntryType;
    amount: Prisma.Decimal;
    balanceBefore: Prisma.Decimal;
    balanceAfter: Prisma.Decimal;
  }) {
    return this.prisma.ledgerEntries.create({ data });
  }

  async getTransactionsByUser(userId: number) {
    return this.prisma.transactions.findMany({
      where: { initiatedByUserId: userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getLedgerEntriesByUser(userId: number) {
    return this.prisma.ledgerEntries.findMany({
      where: { account: { userId } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async loadMoneyTransaction(params: {
    bankAccountId: number;
    walletAccountId: number;
    bankBalance: Prisma.Decimal;
    walletBalance: Prisma.Decimal;
    amount: Prisma.Decimal;
    userId: number;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const updatedBank = await tx.accounts.update({
        where: { id: params.bankAccountId },
        data: { balance: params.bankBalance.sub(params.amount) },
      });

      const updatedWallet = await tx.accounts.update({
        where: { id: params.walletAccountId },
        data: { balance: params.walletBalance.add(params.amount) },
      });

      const transaction = await tx.transactions.create({
        data: {
          referenceNo: crypto.randomUUID(),
          type: 'LOAD_MONEY',
          status: 'SUCCESS',
          amount: params.amount,
          fromAccountId: updatedBank.id,
          toAccountId: updatedWallet.id,
          initiatedByUserId: params.userId,
          description: 'Loaded money from bank to wallet',
          completedAt: new Date(),
        },
      });

      await tx.ledgerEntries.create({
        data: {
          transactionId: transaction.id,
          accountId: updatedWallet.id,
          entryType: 'CREDIT',
          amount: params.amount,
          balanceBefore: params.walletBalance,
          balanceAfter: updatedWallet.balance,
        },
      });

      return transaction;
    });
  }
}
