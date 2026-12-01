import User from '../models/User.js';
import Report, { CATEGORIES } from '../models/Report.js';
import Claim from '../models/Claim.js';
import Notification from '../models/Notification.js';
import RecoveryRecord from '../models/RecoveryRecord.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { removeUpload } from '../utils/fileHelpers.js';
import { buildReportFilter, deleteReportCascade } from './reportController.js';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// @route GET /api/admin/stats
export const getStats = asyncHandler(async (_req, res) => {
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    users,
    totalReports,
    lost,
    found,
    open,
    claimed,
    recovered,
    pendingClaims,
    totalClaims,
    byCategoryRaw,
    perMonthRaw,
  ] = await Promise.all([
    User.countDocuments(),
    Report.countDocuments(),
    Report.countDocuments({ type: 'lost' }),
    Report.countDocuments({ type: 'found' }),
    Report.countDocuments({ status: 'open' }),
    Report.countDocuments({ status: 'claimed' }),
    Report.countDocuments({ status: 'recovered' }),
    Claim.countDocuments({ status: 'pending' }),
    Claim.countDocuments(),
    Report.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    Report.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' }, type: '$type' },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  // Every category is returned (zero-filled) so charts always have a stable shape
  const categoryMap = Object.fromEntries(byCategoryRaw.map((c) => [c._id, c.count]));
  const reportsByCategory = CATEGORIES.map((category) => ({
    category,
    count: categoryMap[category] || 0,
  }));

  // Last 6 months, oldest first, with lost/found split
  const reportsPerMonth = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const countFor = (type) =>
      perMonthRaw.find((r) => r._id.year === year && r._id.month === month && r._id.type === type)
        ?.count || 0;
    const lostCount = countFor('lost');
    const foundCount = countFor('found');
    return {
      month: `${MONTH_LABELS[month - 1]} ${year}`,
      label: MONTH_LABELS[month - 1],
      lost: lostCount,
      found: foundCount,
      total: lostCount + foundCount,
    };
  });

  res.json({
    success: true,
    stats: {
      users,
      totalReports,
      lost,
      found,
      open,
      claimed,
      recovered,
      pendingClaims,
      totalClaims,
      recoveryRate: totalReports ? Math.round((recovered / totalReports) * 100) : 0,
    },
    reportsByCategory,
    reportsPerMonth,
  });
});

// @route GET /api/admin/users
export const getUsers = asyncHandler(async (_req, res) => {
  const [users, reportCounts] = await Promise.all([
    User.find().sort({ createdAt: -1 }).lean(),
    Report.aggregate([{ $group: { _id: '$reportedBy', count: { $sum: 1 } } }]),
  ]);
  const countMap = Object.fromEntries(reportCounts.map((r) => [String(r._id), r.count]));

  res.json({
    success: true,
    users: users.map(({ password, __v, ...user }) => ({
      ...user,
      reportCount: countMap[String(user._id)] || 0,
    })),
  });
});

// @route DELETE /api/admin/users/:id
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (String(user._id) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot delete your own account');
  }
  if (user.role === 'admin') throw new ApiError(400, 'Admin accounts cannot be deleted');

  // Remove the user's reports (with their claims/notifications) and everything they own
  const reports = await Report.find({ reportedBy: user._id });
  for (const report of reports) {
    await deleteReportCascade(report);
  }

  await Promise.all([
    Claim.deleteMany({ claimant: user._id }),
    Notification.deleteMany({ user: user._id }),
    RecoveryRecord.deleteMany({ $or: [{ owner: user._id }, { finder: user._id }] }),
  ]);
  removeUpload(user.avatar);
  await user.deleteOne();

  res.json({ success: true, message: `User ${user.name} deleted` });
});

// @route GET /api/admin/reports
export const getAllReports = asyncHandler(async (req, res) => {
  const reports = await Report.find(buildReportFilter(req.query))
    .sort({ createdAt: -1 })
    .populate('reportedBy', 'name email department avatar');

  res.json({ success: true, reports });
});

// @route GET /api/admin/claims
export const getAllClaims = asyncHandler(async (req, res) => {
  const filter = {};
  if (['pending', 'approved', 'rejected'].includes(req.query.status)) filter.status = req.query.status;

  const claims = await Claim.find(filter)
    .sort({ createdAt: -1 })
    .populate({
      path: 'report',
      select: 'itemName category type status image location reportedBy',
      populate: { path: 'reportedBy', select: 'name email' },
    })
    .populate('claimant', 'name email department avatar')
    .populate('reviewedBy', 'name');

  res.json({ success: true, claims });
});
