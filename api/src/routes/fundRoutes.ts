import { Router } from 'express';
import { FundController } from '../controllers/fundController';
import { AnalyticsController } from '../controllers/analyticsController';

const router = Router();

// GET /api/funds - Get all funds
router.get('/', FundController.getAllFunds);

// GET /api/funds/:id - Get a fund by ID
router.get('/:id', FundController.getFundById);

// GET /api/funds/:fund_id/analytics - Get fund analytics
router.get('/:fund_id/analytics', AnalyticsController.getFundAnalytics);

// POST /api/funds - Create a new fund
router.post('/', FundController.createFund);

// PUT /api/funds/:id - Update a fund
router.put('/:id', FundController.updateFund);

// DELETE /api/funds/:id - Delete a fund
router.delete('/:id', FundController.deleteFund);

export default router;