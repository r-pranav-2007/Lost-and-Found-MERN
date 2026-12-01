import { Router } from 'express';
import {
  getReports,
  getMyReports,
  getReportById,
  createReport,
  updateReport,
  deleteReport,
  getReportMatches,
} from '../controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = Router();

router.route('/').get(getReports).post(protect, upload.single('image'), createReport);

// "/my" must be declared before "/:id" so it is not treated as an id
router.get('/my', protect, getMyReports);

router.get('/:id/matches', getReportMatches);

router
  .route('/:id')
  .get(getReportById)
  .put(protect, upload.single('image'), updateReport)
  .delete(protect, deleteReport);

export default router;
