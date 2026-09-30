import axios from 'axios';
import {
  AccountDto,
  CreateAccountRequest,
  UpdateAccountRequest,
  TransactionCategoryDto,
  CreateTransactionCategoryRequest,
  UpdateTransactionCategoryRequest,
  TransactionDto,
  CreateTransactionRequest,
  UpdateTransactionRequest,
  BudgetDto,
  CreateBudgetRequest,
  UpdateBudgetRequest,
  MonthlySpendingSummaryDto,
  AuthResponse,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor to handle unauthorized / expired tokens
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token and redirect if not on login/register
      const isAuthPath = window.location.pathname.includes('/login') || window.location.pathname.includes('/register');
      if (!isAuthPath) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (data: { username: string; password: string }): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/api/auth/login', data);
    return response.data;
  },
  register: async (data: { username: string; email: string; password: string }): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/api/auth/register', data);
    return response.data;
  },
};

export const accountsService = {
  getAll: async (): Promise<AccountDto[]> => {
    const response = await api.get<AccountDto[]>('/api/accounts');
    return response.data;
  },
  getById: async (id: number): Promise<AccountDto> => {
    const response = await api.get<AccountDto>(`/api/accounts/${id}`);
    return response.data;
  },
  create: async (data: CreateAccountRequest): Promise<number> => {
    const response = await api.post<number>('/api/accounts', data);
    return response.data;
  },
  update: async (id: number, data: UpdateAccountRequest): Promise<void> => {
    await api.put(`/api/accounts/${id}`, data);
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/accounts/${id}`);
  },
};

export const categoriesService = {
  getAll: async (): Promise<TransactionCategoryDto[]> => {
    const response = await api.get<TransactionCategoryDto[]>('/api/categories');
    return response.data;
  },
  getById: async (id: number): Promise<TransactionCategoryDto> => {
    const response = await api.get<TransactionCategoryDto>(`/api/categories/${id}`);
    return response.data;
  },
  create: async (data: CreateTransactionCategoryRequest): Promise<number> => {
    const response = await api.post<number>('/api/categories', data);
    return response.data;
  },
  update: async (id: number, data: UpdateTransactionCategoryRequest): Promise<void> => {
    await api.put(`/api/categories/${id}`, data);
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/categories/${id}`);
  },
};

export const transactionsService = {
  getByAccount: async (accountId: number): Promise<TransactionDto[]> => {
    const response = await api.get<TransactionDto[]>(`/api/transactions/account/${accountId}`);
    return response.data;
  },
  getById: async (id: number): Promise<TransactionDto> => {
    const response = await api.get<TransactionDto>(`/api/transactions/${id}`);
    return response.data;
  },
  create: async (data: CreateTransactionRequest): Promise<number> => {
    const response = await api.post<number>('/api/transactions', data);
    return response.data;
  },
  update: async (id: number, data: UpdateTransactionRequest): Promise<void> => {
    await api.put(`/api/transactions/${id}`, data);
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/transactions/${id}`);
  },
};

export const budgetsService = {
  getAll: async (): Promise<BudgetDto[]> => {
    const response = await api.get<BudgetDto[]>('/api/budgets');
    return response.data;
  },
  getById: async (id: number): Promise<BudgetDto> => {
    const response = await api.get<BudgetDto>(`/api/budgets/${id}`);
    return response.data;
  },
  create: async (data: CreateBudgetRequest): Promise<number> => {
    const response = await api.post<number>('/api/budgets', data);
    return response.data;
  },
  update: async (id: number, data: UpdateBudgetRequest): Promise<void> => {
    await api.put(`/api/budgets/${id}`, data);
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/budgets/${id}`);
  },
};

export const analyticsService = {
  getMonthlySpending: async (year: number, month: number): Promise<MonthlySpendingSummaryDto[]> => {
    const response = await api.get<MonthlySpendingSummaryDto[]>(`/api/analytics/monthly-spending/${year}/${month}`);
    return response.data;
  },
  downloadMonthlySpendingPdf: async (year: number, month: number): Promise<Blob> => {
    const response = await api.get(`/api/analytics/monthly-spending/${year}/${month}/pdf`, {
      responseType: 'blob',
    });
    return response.data;
  },
};

export const aiService = {
  generateAdvice: async (userFinancialSummary: string, userGoals: string): Promise<string> => {
    const response = await api.post<{ advice: string; Advice?: string }>('/api/ai/advice', {
      userFinancialSummary,
      userGoals,
    });
    return response.data.advice || response.data.Advice || '';
  },
  summarizeSpending: async (spendingData: string): Promise<string> => {
    const response = await api.post<{ summary: string; Summary?: string }>('/api/ai/summarize-spending', {
      spendingData,
    });
    return response.data.summary || response.data.Summary || '';
  },
};
