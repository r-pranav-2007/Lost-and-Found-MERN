import User from '../models/User.js';
import Report from '../models/Report.js';
import asyncHandler from '../utils/asyncHandler.js';

// @route GET /api/stats/public  (landing page counters)
export const getPublicStats = asyncHandler(async (_req, res) => {
  const [totalReports, recovered, users, lost, found] = await Promise.all([
    Report.countDocuments(),
    Report.countDocuments({ status: 'recovered' }),
    User.countDocuments({ role: 'student' }),
    Report.countDocuments({ type: 'lost' }),
    Report.countDocuments({ type: 'found' }),
  ]);

  res.json({ success: true, stats: { totalReports, recovered, users, lost, found } });
});
