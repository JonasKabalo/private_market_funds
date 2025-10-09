import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fundRoutes from './routes/fundRoutes';
import investorRoutes from './routes/investorRoutes';
import investmentRoutes from './routes/investmentRoutes';
import { createTables } from './database/migrate';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://your-production-domain.com'] 
    : ['http://localhost:3000', 'http://localhost:5173'], // Vue dev servers
  credentials: true
}));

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

// API routes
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

// Global error handler
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Initialize database and start server
const startServer = async () => {
  try {
    // Create database tables if they don't exist
    await createTables();
    console.log('Database tables initialized');

    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📚 API endpoints:`);
      console.log(`   Funds:`);
      console.log(`   GET    http://localhost:${PORT}/api/funds`);
      console.log(`   GET    http://localhost:${PORT}/api/funds/:id`);
      console.log(`   POST   http://localhost:${PORT}/api/funds`);
      console.log(`   PUT    http://localhost:${PORT}/api/funds/:id`);
      console.log(`   DELETE http://localhost:${PORT}/api/funds/:id`);
      console.log(`   Investors:`);
      console.log(`   GET    http://localhost:${PORT}/api/investors`);
      console.log(`   GET    http://localhost:${PORT}/api/investors/:id`);
      console.log(`   POST   http://localhost:${PORT}/api/investors`);
      console.log(`   PUT    http://localhost:${PORT}/api/investors/:id`);
      console.log(`   DELETE http://localhost:${PORT}/api/investors/:id`);
      console.log(`   Investments:`);
      console.log(`   GET    http://localhost:${PORT}/api/funds/:fund_id/investments`);
      console.log(`   GET    http://localhost:${PORT}/api/investments`);
      console.log(`   GET    http://localhost:${PORT}/api/investments/:investment_id`);
      console.log(`   POST   http://localhost:${PORT}/api/funds/:fund_id/investments`);
      console.log(`   PUT    http://localhost:${PORT}/api/investments/:investment_id`);
      console.log(`   DELETE http://localhost:${PORT}/api/investments/:investment_id`);
      console.log(`💊 Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();