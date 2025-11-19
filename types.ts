export type CategoryType = 'needs' | 'wants' | 'savings';

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: CategoryType;
  date: string; // ISO String YYYY-MM-DD
  createdAt: number;
}

export interface BudgetConfig {
  needs: number; // Percentage (e.g., 50)
  wants: number; // Percentage (e.g., 30)
  savings: number; // Percentage (e.g., 20)
}

export interface UserData {
  transactions: Transaction[];
  budgetConfig: BudgetConfig;
  currency: string; // ISO 4217 Code (e.g., 'USD', 'EUR', 'MXN')
}

export interface MonthlySummary {
  totalIncome: number;
  needsSpent: number;
  wantsSpent: number;
  savingsSpent: number; // For savings, "spent" actually means contributed/saved
  needsLimit: number;
  wantsLimit: number;
  savingsTarget: number;
}