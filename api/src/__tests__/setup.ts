import pool from '../database/connection';
import { createTables } from '../database/migrate';

let isSetupComplete = false;

// Setup for tests - runs once globally
beforeAll(async () => {
  if (!isSetupComplete) {
    try {
      // Ensure tables exist by running migration
      await createTables();
      if (process.env.NODE_ENV !== 'test') {
    console.log('Test database setup complete');
  }
      isSetupComplete = true;
    } catch (error) {
      console.error('Failed to setup test database:', error);
      throw error;
    }
  }
});

// Cleanup after all tests
afterAll(async () => {
  try {
    await clearTestData();
  } catch (error) {
    console.error('Error during test cleanup:', error);
  }
  // Don't end the pool here as other tests might still be running
});

// Clean up before each test to ensure clean state
beforeEach(async () => {
  try {
    // Clear all data but keep tables
    await clearTestData();
  } catch (error) {
    console.error('Error clearing test data:', error);
    // Don't fail the test if cleanup fails, but log it
  }
});

export const clearTestData = async () => {
  const client = await pool.connect();
  try {
    // Use TRUNCATE with CASCADE to reliably clear all related data
    await client.query('TRUNCATE TABLE investments, funds, investors RESTART IDENTITY CASCADE;');
  } catch (error) {
    console.log('Could not truncate tables - they may not exist yet:', (error as Error).message);
  } finally {
    client.release();
  }
};

// Test data factories
export const createTestFund = async (overrides: any = {}) => {
  const client = await pool.connect();
  try {
    const fundData = {
      name: 'Test Fund',
      vintage_year: 2024,
      target_size_usd: 100000000,
      status: 'Fundraising',
      ...overrides
    };
    
    const result = await client.query(
      `INSERT INTO funds (name, vintage_year, target_size_usd, status)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [fundData.name, fundData.vintage_year, fundData.target_size_usd, fundData.status]
    );
    
    return result.rows[0];
  } finally {
    client.release();
  }
};

export const createTestInvestor = async (overrides: any = {}) => {
  const client = await pool.connect();
  try {
    const timestamp = Date.now() + Math.random();
    const investorData = {
      name: 'Test Investor',
      investor_type: 'Individual',
      email: `test${timestamp}@example.com`,
      ...overrides
    };
    
    const result = await client.query(
      `INSERT INTO investors (name, investor_type, email)
       VALUES ($1, $2, $3) RETURNING *`,
      [investorData.name, investorData.investor_type, investorData.email]
    );
    
    return result.rows[0];
  } finally {
    client.release();
  }
};

export const createTestInvestment = async (fundId: string, investorId: string, overrides: any = {}) => {
  const client = await pool.connect();
  try {
    const investmentData = {
      amount_usd: 1000000,
      investment_date: '2024-01-15',
      ...overrides
    };
    
    const result = await client.query(
      `INSERT INTO investments (fund_id, investor_id, amount_usd, investment_date)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [fundId, investorId, investmentData.amount_usd, investmentData.investment_date]
    );
    
    return result.rows[0];
  } finally {
    client.release();
  }
};