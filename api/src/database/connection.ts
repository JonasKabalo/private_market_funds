import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// Use test database when running tests
const isTestEnvironment = process.env.NODE_ENV === 'test' || process.env.JEST_WORKER_ID;
const databaseUrl = isTestEnvironment 
  ? process.env.TEST_DATABASE_URL || process.env.DATABASE_URL?.replace('/private_market_funds', '/private_market_funds_test')
  : process.env.DATABASE_URL;

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  // Help Jest processes exit cleanly by not keeping the event loop alive
  allowExitOnIdle: true,
  // Keep idle clients short-lived during tests
  idleTimeoutMillis: process.env.NODE_ENV === 'test' ? 200 : undefined,
});

export default pool;