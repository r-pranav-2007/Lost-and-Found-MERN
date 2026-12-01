import { Router } from 'express';
import {
  createClaim,
  getMyClaims,
  getReceivedClaims,
  approveClaim,
  rejectClaim,
} from '../controllers/claimController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.post('/', createClaim);
router.get('/my', getMyClaims);
router.get('/received', getReceivedClaims);
router.put('/:id/approve', approveClaim);
router.put('/:id/reject', rejectClaim);

export default router;
