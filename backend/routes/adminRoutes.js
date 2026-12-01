import { Router } from 'express';
import {
  getStats,
  getUsers,
  deleteUser,
  getAllReports,
  getAllClaims,
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);
router.get('/reports', getAllReports);
router.get('/claims', getAllClaims);

export default router;
