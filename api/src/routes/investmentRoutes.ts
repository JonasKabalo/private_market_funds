import { Router } from 'express';
import { InvestmentController } from '../controllers/investmentController';

const router = Router();

// GET /api/funds/:fund_id/investments - Get all investments for a specific fund
router.get('/:fund_id/investments', InvestmentController.getInvestmentsByFund);

// GET /api/investments - Get all investments across all funds
router.get('/investments', InvestmentController.getAllInvestments);

// GET /api/investments/:investment_id - Get investment by ID
router.get('/investments/:investment_id', InvestmentController.getInvestmentById);

// POST /api/funds/:fund_id/investments - Create new investment for a fund
router.post('/:fund_id/investments', InvestmentController.createInvestment);

// PUT /api/investments/:investment_id - Update investment
router.put('/investments/:investment_id', InvestmentController.updateInvestment);

// DELETE /api/investments/:investment_id - Delete investment
router.delete('/investments/:investment_id', InvestmentController.deleteInvestment);

export default router;