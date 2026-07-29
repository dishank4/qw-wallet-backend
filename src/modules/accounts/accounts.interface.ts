import { AccountStatus, AccountType } from '../../generated/prisma/index.js';

export interface ICreateBankAccountRequest {
  userId: number;
}

export interface IDepositCashRequest {
  amount: string;
}

export interface ILoadMoneyRequest {
  amount: string;
}

export interface IAccountResponse {
  id: number;
  userId: number;
  accountType: AccountType;
  balance: string;
  status: AccountStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ITransactionResponse {
  id: number;
  referenceNo: string;
  type: string;
  status: string;
  amount: string;
  fromAccountId: number;
  toAccountId: number;
  initiatedByUserId: number;
  description: string | null;
  createdAt: string;
  completedAt: string | null;
  fromAccountUserId?: number | null;
  toAccountUserId?: number | null;
  fromAccountPublicIdentifier?: string | null;
  toAccountPublicIdentifier?: string | null;
  fromAccountFirstName?: string | null;
  fromAccountLastName?: string | null;
  toAccountFirstName?: string | null;
  toAccountLastName?: string | null;
}

export interface ILedgerEntryResponse {
  id: number;
  transactionId: number;
  accountId: number;
  entryType: string;
  amount: string;
  balanceBefore: string;
  balanceAfter: string;
  createdAt: string;
}
