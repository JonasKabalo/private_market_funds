import pool from './connection';

export const createTables = async (): Promise<void> => {
  const client = await pool.connect();
  
  try {
    // Enable UUID extension
    await client.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');
    
    // Create funds table
    await client.query(`
      CREATE TABLE IF NOT EXISTS funds (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(255) NOT NULL,
        vintage_year INTEGER NOT NULL,
        target_size_usd DECIMAL(15,2) NOT NULL,
        status VARCHAR(50) NOT NULL CHECK (status IN ('Fundraising', 'Investing', 'Closed')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Create investors table
    await client.query(`
      CREATE TABLE IF NOT EXISTS investors (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(255) NOT NULL,
        investor_type VARCHAR(50) NOT NULL CHECK (investor_type IN ('Individual', 'Institution', 'Family Office')),
        email VARCHAR(255) NOT NULL UNIQUE CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Create investments table
    await client.query(`
      CREATE TABLE IF NOT EXISTS investments (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        investor_id UUID NOT NULL REFERENCES investors(id) ON DELETE CASCADE,
        fund_id UUID NOT NULL REFERENCES funds(id) ON DELETE CASCADE,
        amount_usd DECIMAL(15,2) NOT NULL CHECK (amount_usd > 0),
        investment_date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Create indexes for better performance
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_investments_fund_id ON investments(fund_id);
      CREATE INDEX IF NOT EXISTS idx_investments_investor_id ON investments(investor_id);
      CREATE INDEX IF NOT EXISTS idx_investments_date ON investments(investment_date);
    `);
    
    if (process.env.NODE_ENV !== 'test') {
      console.log('Tables created successfully');
    }
  } catch (error) {
    console.error('Error creating tables:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Run migrations if this file is executed directly
if (require.main === module) {
  createTables()
    .then(() => {
      console.log('Migration completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}