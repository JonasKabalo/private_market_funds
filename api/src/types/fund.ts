export interface Fund {
  id?: string; // UUID
  name: string;
  vintage_year: number;
  target_size_gbp: number;
  status: 'Fundraising' | 'Investing' | 'Closed';
  created_at?: string; // ISO date string
}

export interface CreateFundRequest {
  name: string;
  vintage_year: number;
  target_size_gbp: number;
  status: 'Fundraising' | 'Investing' | 'Closed';
}

export interface UpdateFundRequest {
  name?: string;
  vintage_year?: number;
  target_size_gbp?: number;
  status?: 'Fundraising' | 'Investing' | 'Closed';
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}