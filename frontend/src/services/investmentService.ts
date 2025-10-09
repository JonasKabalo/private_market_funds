import axios from 'axios';
import type { Investment, CreateInvestmentRequest, UpdateInvestmentRequest, ApiResponse } from '../types/investment';

const API_BASE_URL = 'http://localhost:3001/api';

export const investmentService = {
  // Get all investments for a specific fund
  async getInvestmentsByFund(fundId: string): Promise<ApiResponse<Investment[]>> {
    try {
      const response = await axios.get(`${API_BASE_URL}/funds/${fundId}/investments`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching fund investments:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch fund investments'
      };
    }
  },

  // Get all investments across all funds
  async getAllInvestments(): Promise<ApiResponse<Investment[]>> {
    try {
      const response = await axios.get(`${API_BASE_URL}/investments`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching all investments:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch investments'
      };
    }
  },

  // Get investment by ID
  async getInvestmentById(id: string): Promise<ApiResponse<Investment>> {
    try {
      const response = await axios.get(`${API_BASE_URL}/investments/${id}`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching investment:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch investment'
      };
    }
  },

  // Create new investment
  async createInvestment(fundId: string, investmentData: CreateInvestmentRequest): Promise<ApiResponse<Investment>> {
    try {
      const response = await axios.post(`${API_BASE_URL}/funds/${fundId}/investments`, investmentData);
      return response.data;
    } catch (error: any) {
      console.error('Error creating investment:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to create investment'
      };
    }
  },

  // Update investment
  async updateInvestment(id: string, investmentData: UpdateInvestmentRequest): Promise<ApiResponse<Investment>> {
    try {
      const response = await axios.put(`${API_BASE_URL}/investments/${id}`, investmentData);
      return response.data;
    } catch (error: any) {
      console.error('Error updating investment:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to update investment'
      };
    }
  },

  // Delete investment
  async deleteInvestment(id: string): Promise<ApiResponse<Investment>> {
    try {
      const response = await axios.delete(`${API_BASE_URL}/investments/${id}`);
      return response.data;
    } catch (error: any) {
      console.error('Error deleting investment:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to delete investment'
      };
    }
  }
};