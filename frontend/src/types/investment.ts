export interface Investment {
  id?: string; // UUID
  investor_id: string; // UUID
  fund_id: string; // UUID
  amount_usd: number; // decimal
  investment_date: string; // date (YYYY-MM-DD)
  created_at?: string; // ISO date string
  // Joined data from API
  investor_name?: string;
  investor_email?: string;
  fund_name?: string;
}

export interface CreateInvestmentRequest {
  investor_id: string;
  fund_id: string;
  amount_usd: number;
  investment_date: string;
}

export interface UpdateInvestmentRequest {
  investor_id?: string;
  amount_usd?: number;
  investment_date?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}