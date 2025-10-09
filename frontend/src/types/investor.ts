export interface Investor {
  id?: string; // UUID
  name: string;
  investor_type: 'Individual' | 'Institution' | 'Family Office';
  email: string;
  created_at?: string; // ISO date string
}

export interface CreateInvestorRequest {
  name: string;
  investor_type: 'Individual' | 'Institution' | 'Family Office';
  email: string;
}

export interface UpdateInvestorRequest {
  name: string;
  investor_type: 'Individual' | 'Institution' | 'Family Office';
  email: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}