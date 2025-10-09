import express from 'express';
import cors from 'cors';
import fundRoutes from '../routes/fundRoutes';
import investorRoutes from '../routes/investorRoutes';
import investmentRoutes from '../routes/investmentRoutes';

export const createTestApp = () => {
  const app = express();
  
  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({ 
      status: 'OK', 
      message: 'Private Market Funds API is running',
      timestamp: new Date().toISOString()
    });
  });

  // API routes - match the exact structure from index.ts
  app.use('/api/funds', fundRoutes);
  app.use('/api/funds', investmentRoutes); // Investment routes are nested under funds
  app.use('/api/investors', investorRoutes);
  app.use('/api', investmentRoutes); // Also expose general investment endpoints

  // 404 handler
  app.use('*', (req, res) => {
    res.status(404).json({
      success: false,
      error: 'Route not found',
      message: `Cannot ${req.method} ${req.originalUrl}`
    });
  });

  // Error handler
  app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Test error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  });

  return app;
};