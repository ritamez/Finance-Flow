import { UserData, Transaction, BudgetConfig } from '../types';

const STORAGE_KEY = 'financeflow_data';
const USER_KEY = 'financeflow_user';

const DEFAULT_CONFIG: BudgetConfig = {
  needs: 50,
  wants: 30,
  savings: 20,
};

const DEFAULT_DATA: UserData = {
  transactions: [],
  budgetConfig: DEFAULT_CONFIG,
  currency: 'MXN', // Default currency
};

export const StorageService = {
  // Simulate Auth
  login: (username: string): boolean => {
    localStorage.setItem(USER_KEY, JSON.stringify({ username, isLoggedIn: true }));
    return true;
  },

  logout: () => {
    localStorage.removeItem(USER_KEY);
  },

  getUser: () => {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  },

  // Data Management
  getData: (): UserData => {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      return DEFAULT_DATA;
    }
    // Ensure currency exists for legacy data
    const parsedData = JSON.parse(data);
    if (!parsedData.currency) {
      parsedData.currency = 'MXN';
    }
    return parsedData;
  },

  saveData: (data: UserData) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  addTransaction: (transaction: Transaction) => {
    const data = StorageService.getData();
    data.transactions.push(transaction);
    StorageService.saveData(data);
    return data;
  },

  deleteTransaction: (id: string) => {
    const data = StorageService.getData();
    data.transactions = data.transactions.filter(t => t.id !== id);
    StorageService.saveData(data);
    return data;
  },

  updateSettings: (config: BudgetConfig, currency: string) => {
    const data = StorageService.getData();
    data.budgetConfig = config;
    data.currency = currency;
    StorageService.saveData(data);
    return data;
  }
};