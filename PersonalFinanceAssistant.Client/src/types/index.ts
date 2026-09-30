export enum AccountType {
  Checking = 0,
  Savings = 1,
  CreditCard = 2,
  Investment = 3,
  Cash = 4,
}

export const AccountTypeLabels: Record<AccountType, string> = {
  [AccountType.Checking]: 'Checking',
  [AccountType.Savings]: 'Savings',
  [AccountType.CreditCard]: 'Credit Card',
  [AccountType.Investment]: 'Investment',
  [AccountType.Cash]: 'Cash',
};

export enum TransactionType {
  Income = 0,
  Expense = 1,
}

export const TransactionTypeLabels: Record<TransactionType, string> = {
  [TransactionType.Income]: 'Income',
  [TransactionType.Expense]: 'Expense',
};

export interface AccountDto {
  id: number;
  userId: number;
  name: string;
  type: AccountType;
  balance: number;
  currency: string;
}

export interface CreateAccountRequest {
  name: string;
  type: AccountType;
  balance: number;
  currency: string;
}

export interface UpdateAccountRequest {
  id: number;
  name: string;
  type: AccountType;
  balance: number;
  currency: string;
}

export interface TransactionCategoryDto {
  id: number;
  userId: number;
  name: string;
  description?: string;
}

export interface CreateTransactionCategoryRequest {
  name: string;
  description?: string;
}

export interface UpdateTransactionCategoryRequest {
  id: number;
  name: string;
  description?: string;
}

export interface TransactionDto {
  id: number;
  accountId: number;
  accountName: string;
  categoryId: number;
  categoryName: string;
  amount: number;
  type: TransactionType;
  date: string;
  description: string;
  notes?: string;
}

export interface CreateTransactionRequest {
  accountId: number;
  categoryId: number;
  amount: number;
  type: TransactionType;
  date: string;
  description: string;
  notes?: string;
}

export interface UpdateTransactionRequest {
  id: number;
  accountId: number;
  categoryId: number;
  amount: number;
  type: TransactionType;
  date: string;
  description: string;
  notes?: string;
}

export interface BudgetDto {
  id: number;
  userId: number;
  categoryId: number;
  categoryName: string;
  amount: number;
  startDate: string;
  endDate: string;
  notes?: string;
}

export interface CreateBudgetRequest {
  categoryId: number;
  amount: number;
  startDate: string;
  endDate: string;
  notes?: string;
}

export interface UpdateBudgetRequest {
  id: number;
  categoryId: number;
  amount: number;
  startDate: string;
  endDate: string;
  notes?: string;
}

export interface MonthlySpendingSummaryDto {
  categoryName: string;
  totalAmount: number;
}

export interface AuthResponse {
  token: string;
  message?: string;
}

export interface UserInfo {
  username: string;
  email?: string;
  id?: string;
}
