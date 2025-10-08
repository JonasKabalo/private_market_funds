export interface Fund {
  id?: number;
  name: string;
  description?: string;
  target_amount?: number;
  current_amount?: number;
  fund_type?: string;
  manager?: string;
  inception_date?: Date;
  created_at?: Date;
  updated_at?: Date;
}

export interface CreateFundRequest {
  name: string;
  description?: string;
  target_amount?: number;
  fund_type?: string;
  manager?: string;
  inception_date?: string; // ISO date string
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}