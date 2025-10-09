import { Request, Response } from 'express';
import pool from '../database/connection';
import { Investor, CreateInvestorRequest, ApiResponse } from '../types/investor';

export class InvestorController {
  // Get all investors
  static async getAllInvestors(req: Request, res: Response): Promise<void> {
    try {
      const result = await pool.query(
        'SELECT * FROM investors ORDER BY created_at DESC'
      );
      
      const response: ApiResponse<Investor[]> = {
        success: true,
        data: result.rows,
        message: 'Investors retrieved successfully'
      };
      
      res.json(response);
    } catch (error) {
      console.error('Error fetching investors:', error);
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to fetch investors'
      };
      res.status(500).json(response);
    }
  }

  // Get investor by ID
  static async getInvestorById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      
      // Validate UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(id)) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Invalid investor ID format'
        };
        res.status(400).json(response);
        return;
      }
      
      const result = await pool.query(
        'SELECT * FROM investors WHERE id = $1',
        [id]
      );
      
      if (result.rows.length === 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Investor not found'
        };
        res.status(404).json(response);
        return;
      }
      
      const response: ApiResponse<Investor> = {
        success: true,
        data: result.rows[0],
        message: 'Investor retrieved successfully'
      };
      
      res.json(response);
    } catch (error) {
      console.error('Error fetching investor:', error);
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to fetch investor'
      };
      res.status(500).json(response);
    }
  }

  // Create new investor
  static async createInvestor(req: Request, res: Response): Promise<void> {
    try {
      const { name, investor_type, email }: CreateInvestorRequest = req.body;
      
      // Validation
      if (!name || !investor_type || !email) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Missing required fields: name, investor_type, and email are required'
        };
        res.status(400).json(response);
        return;
      }
      
      // Validate investor_type
      const validTypes = ['Individual', 'Institution', 'Family Office'];
      if (!validTypes.includes(investor_type)) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Invalid investor_type. Must be one of: Individual, Institution, Family Office'
        };
        res.status(400).json(response);
        return;
      }
      
      // Validate email format
      const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
      if (!emailRegex.test(email)) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Invalid email format'
        };
        res.status(400).json(response);
        return;
      }
      
      const result = await pool.query(
        'INSERT INTO investors (name, investor_type, email) VALUES ($1, $2, $3) RETURNING *',
        [name, investor_type, email]
      );
      
      const response: ApiResponse<Investor> = {
        success: true,
        data: result.rows[0],
        message: 'Investor created successfully'
      };
      
      res.status(201).json(response);
    } catch (error: any) {
      if (process.env.NODE_ENV !== 'test') {
        console.error('Error creating investor:', error);
      }
      
      // Handle unique constraint violation for email
      if (error.code === '23505' && error.constraint === 'investors_email_key') {
        const response: ApiResponse<null> = {
          success: false,
          error: 'An investor with this email already exists'
        };
        res.status(409).json(response);
        return;
      }
      
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to create investor'
      };
      res.status(500).json(response);
    }
  }

  // Update investor
  static async updateInvestor(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, investor_type, email }: CreateInvestorRequest = req.body;
      
      // Validate UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(id)) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Invalid investor ID format'
        };
        res.status(400).json(response);
        return;
      }
      
      // Validation
      if (!name || !investor_type || !email) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Missing required fields: name, investor_type, and email are required'
        };
        res.status(400).json(response);
        return;
      }
      
      // Validate investor_type
      const validTypes = ['Individual', 'Institution', 'Family Office'];
      if (!validTypes.includes(investor_type)) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Invalid investor_type. Must be one of: Individual, Institution, Family Office'
        };
        res.status(400).json(response);
        return;
      }
      
      // Validate email format
      const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
      if (!emailRegex.test(email)) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Invalid email format'
        };
        res.status(400).json(response);
        return;
      }
      
      const result = await pool.query(
        'UPDATE investors SET name = $1, investor_type = $2, email = $3 WHERE id = $4 RETURNING *',
        [name, investor_type, email, id]
      );
      
      if (result.rows.length === 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Investor not found'
        };
        res.status(404).json(response);
        return;
      }
      
      const response: ApiResponse<Investor> = {
        success: true,
        data: result.rows[0],
        message: 'Investor updated successfully'
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error updating investor:', error);
      
      // Handle unique constraint violation for email
      if (error.code === '23505' && error.constraint === 'investors_email_key') {
        const response: ApiResponse<null> = {
          success: false,
          error: 'An investor with this email already exists'
        };
        res.status(409).json(response);
        return;
      }
      
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to update investor'
      };
      res.status(500).json(response);
    }
  }

  // Delete investor
  static async deleteInvestor(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      
      // Validate UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(id)) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Invalid investor ID format'
        };
        res.status(400).json(response);
        return;
      }
      
      const result = await pool.query(
        'DELETE FROM investors WHERE id = $1 RETURNING *',
        [id]
      );
      
      if (result.rows.length === 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Investor not found'
        };
        res.status(404).json(response);
        return;
      }
      
      const response: ApiResponse<Investor> = {
        success: true,
        data: result.rows[0],
        message: 'Investor deleted successfully'
      };
      
      res.json(response);
    } catch (error) {
      console.error('Error deleting investor:', error);
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to delete investor'
      };
      res.status(500).json(response);
    }
  }
}