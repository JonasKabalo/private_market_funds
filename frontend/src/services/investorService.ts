import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

export interface Investor {
  id?: string;
  name: string;
  investor_type: 'Individual' | 'Institution' | 'Family Office';
  email: string;
  created_at?: string;
}

export interface CreateInvestorRequest {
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

export const investorService = {
  // Get all investors
  async getAllInvestors(): Promise<ApiResponse<Investor[]>> {
    try {
      const response = await axios.get(`${API_BASE_URL}/investors`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching investors:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch investors'
      };
    }
  },

  // Get investor by ID
  async getInvestorById(id: string): Promise<ApiResponse<Investor>> {
    try {
      const response = await axios.get(`${API_BASE_URL}/investors/${id}`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching investor:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch investor'
      };
    }
  },

  // Create new investor
  async createInvestor(investorData: CreateInvestorRequest): Promise<ApiResponse<Investor>> {
    try {
      const response = await axios.post(`${API_BASE_URL}/investors`, investorData);
      return response.data;
    } catch (error: any) {
      console.error('Error creating investor:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to create investor'
      };
    }
  },

  // Update investor
  async updateInvestor(id: string, investorData: CreateInvestorRequest): Promise<ApiResponse<Investor>> {
    try {
      const response = await axios.put(`${API_BASE_URL}/investors/${id}`, investorData);
      return response.data;
    } catch (error: any) {
      console.error('Error updating investor:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to update investor'
      };
    }
  },

  // Delete investor
  async deleteInvestor(id: string): Promise<ApiResponse<Investor>> {
    try {
      const response = await axios.delete(`${API_BASE_URL}/investors/${id}`);
      return response.data;
    } catch (error: any) {
      console.error('Error deleting investor:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to delete investor'
      };
    }
  }
};