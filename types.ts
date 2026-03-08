
export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string;
}

export interface Budget {
  category: string;
  limit: number;
}

export enum Intent {
  ADD_EXPENSE = 'ADD_EXPENSE',
  ADD_INCOME = 'ADD_INCOME',
  SET_BUDGET = 'SET_BUDGET',
  QUERY_BALANCE = 'QUERY_BALANCE',
  QUERY_SPENDING = 'QUERY_SPENDING',
  UNKNOWN = 'UNKNOWN'
}

export interface NLPResult {
  intent: Intent;
  data: {
    amount?: number;
    category?: string;
    description?: string;
    date?: string;
    timeframe?: string;
  };
  aiResponse: string;
}
