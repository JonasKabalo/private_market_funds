export interface Fund {
  id?: number;
  name: string;
  description?: string;
  target_amount?: number;
  current_amount?: number;
  fund_type?: string;
  manager?: string;
  inception_date?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateFundRequest {
  name: string;
  description?: string;
  target_amount?: number;
  fund_type?: string;
  manager?: string;
  inception_date?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}