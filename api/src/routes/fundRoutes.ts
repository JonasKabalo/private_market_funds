import { Router } from 'express';
import { FundController } from '../controllers/fundController';

const router = Router();

// GET /api/funds - Get all funds
router.get('/', FundController.getAllFunds);

// GET /api/funds/:id - Get a fund by ID
router.get('/:id', FundController.getFundById);

// POST /api/funds - Create a new fund
router.post('/', FundController.createFund);

// PUT /api/funds/:id - Update a fund
router.put('/:id', FundController.updateFund);

// DELETE /api/funds/:id - Delete a fund
router.delete('/:id', FundController.deleteFund);

export default router;