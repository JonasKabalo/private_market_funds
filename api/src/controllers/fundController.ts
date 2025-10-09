import { Request, Response } from 'express';
import pool from '../database/connection';
import { Fund, CreateFundRequest, UpdateFundRequest, ApiResponse } from '../types/fund';

export class FundController {
  // GET /funds - Retrieve all funds
  static async getAllFunds(req: Request, res: Response): Promise<void> {
    try {
      const result = await pool.query(
        'SELECT * FROM funds ORDER BY created_at DESC'
      );
      
      const response: ApiResponse<Fund[]> = {
        success: true,
        data: result.rows,
        message: 'Funds retrieved successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      console.error('Error fetching funds:', error);
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to fetch funds'
      };
      res.status(500).json(response);
    }
  }

  // GET /funds/:id - Get a fund by ID
  static async getFundById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      // Validate UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(id)) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Invalid fund ID format'
        };
        res.status(400).json(response);
        return;
      }

      const result = await pool.query('SELECT * FROM funds WHERE id = $1', [id]);

      if (result.rows.length === 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Fund not found'
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse<Fund> = {
        success: true,
        data: result.rows[0],
        message: 'Fund retrieved successfully'
      };

      res.status(200).json(response);
    } catch (error) {
      console.error('Error fetching fund:', error);
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to fetch fund'
      };
      res.status(500).json(response);
    }
  }

  // POST /funds - Create a new fund
  static async createFund(req: Request, res: Response): Promise<void> {
    try {
      const {
        name,
        vintage_year,
        target_size_usd,
        status
      }: CreateFundRequest = req.body;

      // Validate required fields
      if (!name || name.trim() === '') {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Fund name is required'
        };
        res.status(400).json(response);
        return;
      }

      if (!vintage_year || vintage_year < 1900 || vintage_year > new Date().getFullYear() + 10) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Valid vintage year is required'
        };
        res.status(400).json(response);
        return;
      }

      if (!target_size_usd || target_size_usd <= 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Target size must be a positive number'
        };
        res.status(400).json(response);
        return;
      }

      if (!['Fundraising', 'Investing', 'Closed'].includes(status)) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Status must be Fundraising, Investing, or Closed'
        };
        res.status(400).json(response);
        return;
      }

      // Insert new fund
      const result = await pool.query(
        `INSERT INTO funds (name, vintage_year, target_size_usd, status)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [name, vintage_year, target_size_usd, status]
      );

      const response: ApiResponse<Fund> = {
        success: true,
        data: result.rows[0],
        message: 'Fund created successfully'
      };

      res.status(201).json(response);
    } catch (error) {
      console.error('Error creating fund:', error);
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to create fund'
      };
      res.status(500).json(response);
    }
  }

  // PUT /funds/:id - Update a fund
  static async updateFund(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const {
        name,
        vintage_year,
        target_size_usd,
        status
      }: UpdateFundRequest = req.body;

      // Validate UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(id)) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Invalid fund ID format'
        };
        res.status(400).json(response);
        return;
      }

      // Build dynamic update query
      const updates: string[] = [];
      const values: any[] = [];
      let paramCount = 1;

      if (name !== undefined) {
        if (!name.trim()) {
          const response: ApiResponse<null> = {
            success: false,
            error: 'Fund name cannot be empty'
          };
          res.status(400).json(response);
          return;
        }
        updates.push(`name = $${paramCount++}`);
        values.push(name);
      }

      if (vintage_year !== undefined) {
        if (vintage_year < 1900 || vintage_year > new Date().getFullYear() + 10) {
          const response: ApiResponse<null> = {
            success: false,
            error: 'Invalid vintage year'
          };
          res.status(400).json(response);
          return;
        }
        updates.push(`vintage_year = $${paramCount++}`);
        values.push(vintage_year);
      }

      if (target_size_usd !== undefined) {
        if (target_size_usd <= 0) {
          const response: ApiResponse<null> = {
            success: false,
            error: 'Target size must be greater than 0'
          };
          res.status(400).json(response);
          return;
        }
        updates.push(`target_size_usd = $${paramCount++}`);
        values.push(target_size_usd);
      }

      if (status !== undefined) {
        if (!['Fundraising', 'Investing', 'Closed'].includes(status)) {
          const response: ApiResponse<null> = {
            success: false,
            error: 'Status must be Fundraising, Investing, or Closed'
          };
          res.status(400).json(response);
          return;
        }
        updates.push(`status = $${paramCount++}`);
        values.push(status);
      }

      if (updates.length === 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'No fields to update'
        };
        res.status(400).json(response);
        return;
      }

      values.push(id); // Add ID as the last parameter

      const query = `
        UPDATE funds 
        SET ${updates.join(', ')} 
        WHERE id = $${paramCount}
        RETURNING *
      `;

      const result = await pool.query(query, values);

      if (result.rows.length === 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Fund not found'
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse<Fund> = {
        success: true,
        data: result.rows[0],
        message: 'Fund updated successfully'
      };

      res.status(200).json(response);
    } catch (error) {
      console.error('Error updating fund:', error);
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to update fund'
      };
      res.status(500).json(response);
    }
  }

  // DELETE /funds/:id - Delete a fund
  static async deleteFund(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      // Validate UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(id)) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Invalid fund ID format'
        };
        res.status(400).json(response);
        return;
      }

      // First check if the fund exists
      const checkResult = await pool.query('SELECT id, name FROM funds WHERE id = $1', [id]);
      
      if (checkResult.rows.length === 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Fund not found'
        };
        res.status(404).json(response);
        return;
      }

      const fundName = checkResult.rows[0].name;

      // Delete the fund
      await pool.query('DELETE FROM funds WHERE id = $1', [id]);

      const response: ApiResponse<{ id: string; name: string }> = {
        success: true,
        data: { id, name: fundName },
        message: 'Fund deleted successfully'
      };

      res.status(200).json(response);
    } catch (error) {
      console.error('Error deleting fund:', error);
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to delete fund'
      };
      res.status(500).json(response);
    }
  }
}