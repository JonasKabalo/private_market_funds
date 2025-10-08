import { Router } from 'express';
import { FundController } from '../controllers/fundController';

const router = Router();

// GET /api/funds - Get all funds
router.get('/funds', FundController.getAllFunds);

// POST /api/funds - Create a new fund
router.post('/funds', FundController.createFund);

export default router;