import { Request, Response } from 'express';
import pool from '../database/connection';
import { Investment, CreateInvestmentRequest, UpdateInvestmentRequest, ApiResponse } from '../types/investment';

export class InvestmentController {

  // Get all investments for a specific fund
  static async getInvestmentsByFund(req: Request, res: Response): Promise<void> {
    try {
      const { fund_id } = req.params;
      
      // Validate fund_id UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(fund_id)) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Invalid fund ID format'
        };
        res.status(400).json(response);
        return;
      }
      
      // Check if fund exists
      const fundExists = await pool.query('SELECT id FROM funds WHERE id = $1', [fund_id]);
      if (fundExists.rows.length === 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Fund not found'
        };
        res.status(404).json(response);
        return;
      }
      
      const result = await pool.query(`
        SELECT 
          i.id,
          i.investor_id,
          i.fund_id,
          i.amount_usd,
          TO_CHAR(i.investment_date, 'YYYY-MM-DD') as investment_date,
          i.created_at,
          inv.name as investor_name,
          inv.email as investor_email,
          f.name as fund_name
        FROM investments i
        JOIN investors inv ON i.investor_id = inv.id
        JOIN funds f ON i.fund_id = f.id
        WHERE i.fund_id = $1
        ORDER BY i.investment_date DESC, i.created_at DESC
      `, [fund_id]);
      
      const response: ApiResponse<Investment[]> = {
        success: true,
        data: result.rows,
        message: 'Investments retrieved successfully'
      };
      
      res.json(response);
    } catch (error) {
      console.error('Error fetching investments:', error);
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to fetch investments'
      };
      res.status(500).json(response);
    }
  }

  // Get all investments (across all funds)
  static async getAllInvestments(req: Request, res: Response): Promise<void> {
    try {
      const result = await pool.query(`
        SELECT 
          i.id,
          i.investor_id,
          i.fund_id,
          i.amount_usd,
          TO_CHAR(i.investment_date, 'YYYY-MM-DD') as investment_date,
          i.created_at,
          inv.name as investor_name,
          inv.email as investor_email,
          f.name as fund_name
        FROM investments i
        JOIN investors inv ON i.investor_id = inv.id
        JOIN funds f ON i.fund_id = f.id
        ORDER BY i.investment_date DESC, i.created_at DESC
      `);
      
      const response: ApiResponse<Investment[]> = {
        success: true,
        data: result.rows,
        message: 'All investments retrieved successfully'
      };
      
      res.json(response);
    } catch (error) {
      console.error('Error fetching all investments:', error);
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to fetch investments'
      };
      res.status(500).json(response);
    }
  }

  // Get investment by ID
  static async getInvestmentById(req: Request, res: Response): Promise<void> {
    try {
      const { investment_id } = req.params;
      
      // Validate UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(investment_id)) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Invalid investment ID format'
        };
        res.status(400).json(response);
        return;
      }
      
      const result = await pool.query(`
        SELECT 
          i.id,
          i.investor_id,
          i.fund_id,
          i.amount_usd,
          TO_CHAR(i.investment_date, 'YYYY-MM-DD') as investment_date,
          i.created_at,
          inv.name as investor_name,
          inv.email as investor_email,
          f.name as fund_name
        FROM investments i
        JOIN investors inv ON i.investor_id = inv.id
        JOIN funds f ON i.fund_id = f.id
        WHERE i.id = $1
      `, [investment_id]);
      
      if (result.rows.length === 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Investment not found'
        };
        res.status(404).json(response);
        return;
      }
      
      const response: ApiResponse<Investment> = {
        success: true,
        data: result.rows[0],
        message: 'Investment retrieved successfully'
      };
      
      res.json(response);
    } catch (error) {
      console.error('Error fetching investment:', error);
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to fetch investment'
      };
      res.status(500).json(response);
    }
  }

  // Create new investment
  static async createInvestment(req: Request, res: Response): Promise<void> {
    try {
      const { fund_id } = req.params;
      const { investor_id, amount_usd, investment_date }: CreateInvestmentRequest = req.body;
      
      // Validate required fields
      if (!investor_id || !amount_usd || !investment_date) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Missing required fields: investor_id, amount_usd, and investment_date are required'
        };
        res.status(400).json(response);
        return;
      }

      // Validate UUIDs
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(fund_id) || !uuidRegex.test(investor_id)) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Invalid fund ID or investor ID format'
        };
        res.status(400).json(response);
        return;
      }
      
      // Validate amount
      if (amount_usd <= 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Investment amount must be greater than 0'
        };
        res.status(400).json(response);
        return;
      }
      
      // Validate date format (YYYY-MM-DD)
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(investment_date)) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Investment date must be in YYYY-MM-DD format'
        };
        res.status(400).json(response);
        return;
      }
      
      // Check if fund exists
      const fundExists = await pool.query('SELECT id FROM funds WHERE id = $1', [fund_id]);
      if (fundExists.rows.length === 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Fund not found'
        };
        res.status(404).json(response);
        return;
      }
      
      // Check if investor exists
      const investorExists = await pool.query('SELECT id FROM investors WHERE id = $1', [investor_id]);
      if (investorExists.rows.length === 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Investor not found'
        };
        res.status(404).json(response);
        return;
      }
      
      const result = await pool.query(
        `INSERT INTO investments (investor_id, fund_id, amount_usd, investment_date)
         VALUES ($1, $2, $3, $4)
         RETURNING id, investor_id, fund_id, amount_usd, TO_CHAR(investment_date, 'YYYY-MM-DD') as investment_date, created_at`,
        [investor_id, fund_id, amount_usd, investment_date]
      );
      
      const response: ApiResponse<Investment> = {
        success: true,
        data: result.rows[0],
        message: 'Investment created successfully'
      };
      
      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error creating investment:', error);
      
      // Handle foreign key constraint violations
      if (error.code === '23503') {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Invalid fund ID or investor ID'
        };
        res.status(400).json(response);
        return;
      }
      
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to create investment'
      };
      res.status(500).json(response);
    }
  }

  // Update investment
  static async updateInvestment(req: Request, res: Response): Promise<void> {
    try {
      const { investment_id } = req.params;
      const { investor_id, amount_usd, investment_date }: UpdateInvestmentRequest = req.body;
      
      // Validate UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(investment_id)) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Invalid investment ID format'
        };
        res.status(400).json(response);
        return;
      }
      
      // Build dynamic update query
      const updates: string[] = [];
      const values: any[] = [];
      let paramCount = 1;
      
      if (investor_id !== undefined) {
        if (!uuidRegex.test(investor_id)) {
          const response: ApiResponse<null> = {
            success: false,
            error: 'Invalid investor ID format'
          };
          res.status(400).json(response);
          return;
        }
        
        // Check if investor exists
        const investorExists = await pool.query('SELECT id FROM investors WHERE id = $1', [investor_id]);
        if (investorExists.rows.length === 0) {
          const response: ApiResponse<null> = {
            success: false,
            error: 'Investor not found'
          };
          res.status(404).json(response);
          return;
        }
        
        updates.push(`investor_id = $${paramCount++}`);
        values.push(investor_id);
      }
      
      if (amount_usd !== undefined) {
        if (amount_usd <= 0) {
          const response: ApiResponse<null> = {
            success: false,
            error: 'Investment amount must be greater than 0'
          };
          res.status(400).json(response);
          return;
        }
        updates.push(`amount_usd = $${paramCount++}`);
        values.push(amount_usd);
      }
      
      if (investment_date !== undefined) {
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(investment_date)) {
          const response: ApiResponse<null> = {
            success: false,
            error: 'Investment date must be in YYYY-MM-DD format'
          };
          res.status(400).json(response);
          return;
        }
        updates.push(`investment_date = $${paramCount++}`);
        values.push(investment_date);
      }
      
      if (updates.length === 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'No valid fields to update'
        };
        res.status(400).json(response);
        return;
      }
      
      values.push(investment_id);
  const query = `UPDATE investments SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING id, investor_id, fund_id, amount_usd, TO_CHAR(investment_date, 'YYYY-MM-DD') as investment_date, created_at`;
      
      const result = await pool.query(query, values);
      
      if (result.rows.length === 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Investment not found'
        };
        res.status(404).json(response);
        return;
      }
      
      const response: ApiResponse<Investment> = {
        success: true,
        data: result.rows[0],
        message: 'Investment updated successfully'
      };
      
      res.json(response);
    } catch (error) {
      console.error('Error updating investment:', error);
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to update investment'
      };
      res.status(500).json(response);
    }
  }

  // Delete investment
  static async deleteInvestment(req: Request, res: Response): Promise<void> {
    try {
      const { investment_id } = req.params;
      
      // Validate UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(investment_id)) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Invalid investment ID format'
        };
        res.status(400).json(response);
        return;
      }
      
      const result = await pool.query(
        `DELETE FROM investments WHERE id = $1 
         RETURNING id, investor_id, fund_id, amount_usd, TO_CHAR(investment_date, 'YYYY-MM-DD') as investment_date, created_at`,
        [investment_id]
      );
      
      if (result.rows.length === 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Investment not found'
        };
        res.status(404).json(response);
        return;
      }
      
      const response: ApiResponse<Investment> = {
        success: true,
        data: result.rows[0],
        message: 'Investment deleted successfully'
      };
      
      res.json(response);
    } catch (error) {
      console.error('Error deleting investment:', error);
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to delete investment'
      };
      res.status(500).json(response);
    }
  }
}