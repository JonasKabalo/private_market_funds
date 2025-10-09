import pool from './connection';

// This migration updates the column name from target_size_usd to target_size_gbp
export const updateCurrencyColumn = async (): Promise<void> => {
  const client = await pool.connect();
  
  try {
    // Check if the column exists before attempting to rename
    const columnExists = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'funds' AND column_name = 'target_size_usd'
    `);
    
    if (columnExists.rows.length > 0) {
      console.log('Renaming column target_size_usd to target_size_gbp...');
      await client.query('ALTER TABLE funds RENAME COLUMN target_size_usd TO target_size_gbp;');
      console.log('Column renamed successfully');
    } else {
      console.log('Column target_size_usd does not exist, no changes needed');
    }
    
  } catch (error) {
    console.error('Error updating currency column:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Run migration if this file is executed directly
if (require.main === module) {
  updateCurrencyColumn()
    .then(() => {
      console.log('Currency migration completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Currency migration failed:', error);
      process.exit(1);
    });
}