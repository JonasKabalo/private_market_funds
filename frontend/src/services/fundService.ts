import axios from 'axios';
import type { Fund, CreateFundRequest, UpdateFundRequest, ApiResponse } from '../types/fund';

const API_BASE_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export class FundService {
  static async getAllFunds(): Promise<Fund[]> {
    try {
      const response = await api.get<ApiResponse<Fund[]>>('/funds');
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error(response.data.error || 'Failed to fetch funds');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.error || error.message);
      }
      throw error;
    }
  }

  static async getFundById(id: string): Promise<Fund> {
    try {
      const response = await api.get<ApiResponse<Fund>>(`/funds/${id}`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error(response.data.error || 'Failed to fetch fund');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.error || error.message);
      }
      throw error;
    }
  }

  static async createFund(fund: CreateFundRequest): Promise<Fund> {
    try {
      const response = await api.post<ApiResponse<Fund>>('/funds', fund);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error(response.data.error || 'Failed to create fund');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.error || error.message);
      }
      throw error;
    }
  }

  static async updateFund(id: string, updates: UpdateFundRequest): Promise<Fund> {
    try {
      const response = await api.put<ApiResponse<Fund>>(`/funds/${id}`, updates);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error(response.data.error || 'Failed to update fund');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.error || error.message);
      }
      throw error;
    }
  }

  static async deleteFund(id: string): Promise<{ id: string; name: string }> {
    try {
      const response = await api.delete<ApiResponse<{ id: string; name: string }>>(`/funds/${id}`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error(response.data.error || 'Failed to delete fund');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.error || error.message);
      }
      throw error;
    }
  }
}