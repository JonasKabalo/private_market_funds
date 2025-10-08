import { Request, Response } from 'express';
import pool from '../database/connection';
import { Fund, CreateFundRequest, ApiResponse } from '../types/fund';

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

  // POST /funds - Create a new fund
  static async createFund(req: Request, res: Response): Promise<void> {
    try {
      const {
        name,
        description,
        target_amount,
        fund_type,
        manager,
        inception_date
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

      // Convert inception_date string to Date if provided
      const inceptionDateValue = inception_date ? new Date(inception_date) : null;

      const result = await pool.query(
        `INSERT INTO funds (name, description, target_amount, fund_type, manager, inception_date)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [name, description || null, target_amount || null, fund_type || null, manager || null, inceptionDateValue]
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
}