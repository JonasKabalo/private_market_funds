import { Router } from 'express';
import { InvestorController } from '../controllers/investorController';

const router = Router();

// GET /api/investors - Get all investors
router.get('/', InvestorController.getAllInvestors);

// GET /api/investors/:id - Get investor by ID
router.get('/:id', InvestorController.getInvestorById);

// POST /api/investors - Create new investor
router.post('/', InvestorController.createInvestor);

// PUT /api/investors/:id - Update investor
router.put('/:id', InvestorController.updateInvestor);

// DELETE /api/investors/:id - Delete investor
router.delete('/:id', InvestorController.deleteInvestor);

export default router;