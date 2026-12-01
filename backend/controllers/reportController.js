import Report from '../models/Report.js';
import Claim from '../models/Claim.js';
import Notification from '../models/Notification.js';
import RecoveryRecord from '../models/RecoveryRecord.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { isOwnerOrAdmin } from '../middleware/authMiddleware.js';
import { findMatches, runMatchingForNewReport } from '../utils/matchEngine.js';
import { removeUpload, toPublicPath } from '../utils/fileHelpers.js';

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Builds a Mongo filter from ?search, ?type, ?category, ?status (shared with admin listing). */
export const buildReportFilter = ({ search, type, category, status }) => {
  const filter = {};
  if (type && ['lost', 'found'].includes(type)) filter.type = type;
  if (category && category !== 'All') filter.category = category;
  if (status && ['open', 'claimed', 'recovered'].includes(status)) filter.status = status;
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ itemName: regex }, { description: regex }, { location: regex }];
  }
  return filter;
};

const parsePagination = (query, defaultLimit = 12) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || defaultLimit, 1), 100);
  return { page, limit, skip: (page - 1) * limit };
};

// @route GET /api/reports  (public)
export const getReports = asyncHandler(async (req, res) => {
  const filter = buildReportFilter(req.query);
  const { page, limit, skip } = parsePagination(req.query);
  const sort = req.query.sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('reportedBy', 'name avatar department'),
    Report.countDocuments(filter),
  ]);

  res.json({ success: true, reports, page, pages: Math.ceil(total / limit) || 1, total });
});

// @route GET /api/reports/my  (protected)
export const getMyReports = asyncHandler(async (req, res) => {
  const reports = await Report.find({ reportedBy: req.user._id }).sort({ createdAt: -1 }).lean();

  // Attach the number of pending claims to each report for the dashboard
  const pendingCounts = await Claim.aggregate([
    { $match: { report: { $in: reports.map((r) => r._id) }, status: 'pending' } },
    { $group: { _id: '$report', count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(pendingCounts.map((c) => [String(c._id), c.count]));

  res.json({
    success: true,
    reports: reports.map((r) => ({ ...r, pendingClaims: countMap[String(r._id)] || 0 })),
  });
});

// @route GET /api/reports/:id  (public)
export const getReportById = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id).populate(
    'reportedBy',
    'name email phone department avatar studentId createdAt'
  );
  if (!report) throw new ApiError(404, 'Report not found');
  res.json({ success: true, report });
});

// @route POST /api/reports  (protected, multipart: optional "image")
export const createReport = asyncHandler(async (req, res) => {
  const { type, itemName, category, description, color, location, date, identifyingDetails } =
    req.body;

  if (date && new Date(date) > new Date()) {
    throw new ApiError(400, 'Date cannot be in the future');
  }

  const report = await Report.create({
    type,
    itemName,
    category,
    description,
    color,
    location,
    date,
    identifyingDetails,
    image: toPublicPath(req.file),
    reportedBy: req.user._id,
  });

  // Smart matching must never block report creation
  let matchCount = 0;
  try {
    const matches = await runMatchingForNewReport(report);
    matchCount = matches.length;
  } catch (error) {
    console.error('Match engine error:', error.message);
  }

  await report.populate('reportedBy', 'name avatar department');
  res.status(201).json({ success: true, report, matchCount });
});

// @route PUT /api/reports/:id  (owner or admin, multipart: optional "image")
export const updateReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) throw new ApiError(404, 'Report not found');
  if (!isOwnerOrAdmin(req.user, report.reportedBy)) {
    throw new ApiError(403, 'You can only edit your own reports');
  }

  const editable = [
    'type',
    'itemName',
    'category',
    'description',
    'color',
    'location',
    'date',
    'identifyingDetails',
    'status',
  ];
  editable.forEach((field) => {
    if (req.body[field] !== undefined) report[field] = req.body[field];
  });

  if (req.body.date && new Date(req.body.date) > new Date()) {
    throw new ApiError(400, 'Date cannot be in the future');
  }

  let oldImage = '';
  if (req.file) {
    oldImage = report.image;
    report.image = toPublicPath(req.file);
  } else if (req.body.removeImage === 'true') {
    oldImage = report.image;
    report.image = '';
  }

  await report.save();
  if (oldImage) removeUpload(oldImage);

  await report.populate('reportedBy', 'name avatar department');
  res.json({ success: true, report });
});

/** Removes a report and everything that hangs off it (claims, notifications, records, image). */
export const deleteReportCascade = async (report) => {
  await Promise.all([
    Claim.deleteMany({ report: report._id }),
    Notification.deleteMany({ relatedReport: report._id }),
    RecoveryRecord.deleteMany({ report: report._id }),
  ]);
  removeUpload(report.image);
  await report.deleteOne();
};

// @route DELETE /api/reports/:id  (owner or admin)
export const deleteReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) throw new ApiError(404, 'Report not found');
  if (!isOwnerOrAdmin(req.user, report.reportedBy)) {
    throw new ApiError(403, 'You can only delete your own reports');
  }

  await deleteReportCascade(report);
  res.json({ success: true, message: 'Report deleted' });
});

// @route GET /api/reports/:id/matches  (public)
export const getReportMatches = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id).lean();
  if (!report) throw new ApiError(404, 'Report not found');

  const limit = Math.min(parseInt(req.query.limit, 10) || 6, 20);
  const matches = await findMatches(report, { minScore: 30, limit });

  res.json({ success: true, matches });
});
