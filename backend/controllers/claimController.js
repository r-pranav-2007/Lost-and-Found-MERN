import Claim from '../models/Claim.js';
import Report from '../models/Report.js';
import Notification from '../models/Notification.js';
import RecoveryRecord from '../models/RecoveryRecord.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { isOwnerOrAdmin } from '../middleware/authMiddleware.js';

const REPORT_FIELDS = 'itemName category type status image location date reportedBy';
const USER_FIELDS = 'name email phone department avatar studentId';

// @route POST /api/claims  body: { reportId, message }
export const createClaim = asyncHandler(async (req, res) => {
  const reportId = req.body.reportId || req.body.report;
  const { message } = req.body;

  if (!reportId) throw new ApiError(400, 'Report id is required');
  if (!message || !message.trim()) throw new ApiError(400, 'Please describe your proof of ownership');

  const report = await Report.findById(reportId);
  if (!report) throw new ApiError(404, 'Report not found');
  if (report.status === 'recovered') throw new ApiError(400, 'This item has already been recovered');
  if (String(report.reportedBy) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot claim your own report');
  }

  const duplicate = await Claim.findOne({ report: report._id, claimant: req.user._id, status: 'pending' });
  if (duplicate) throw new ApiError(400, 'You already have a pending claim on this item');

  const claim = await Claim.create({ report: report._id, claimant: req.user._id, message });

  if (report.status === 'open') {
    report.status = 'claimed';
    await report.save();
  }

  const notifyText =
    report.type === 'found'
      ? `${req.user.name} says they are the owner of the "${report.itemName}" you found.`
      : `${req.user.name} says they found your "${report.itemName}".`;

  await Notification.create({
    user: report.reportedBy,
    type: 'claim',
    title: 'New claim on your report',
    message: notifyText,
    link: '/dashboard',
    relatedReport: report._id,
  });

  await claim.populate({ path: 'report', select: REPORT_FIELDS });
  res.status(201).json({ success: true, claim });
});

// @route GET /api/claims/my  (claims I made)
export const getMyClaims = asyncHandler(async (req, res) => {
  const claims = await Claim.find({ claimant: req.user._id })
    .sort({ createdAt: -1 })
    .populate({
      path: 'report',
      select: REPORT_FIELDS,
      populate: { path: 'reportedBy', select: 'name avatar' },
    })
    .populate('reviewedBy', 'name');

  res.json({ success: true, claims });
});

// @route GET /api/claims/received  (claims on my reports)
export const getReceivedClaims = asyncHandler(async (req, res) => {
  const myReportIds = await Report.find({ reportedBy: req.user._id }).distinct('_id');

  const claims = await Claim.find({ report: { $in: myReportIds } })
    .sort({ createdAt: -1 })
    .populate('report', REPORT_FIELDS)
    .populate('claimant', USER_FIELDS)
    .populate('reviewedBy', 'name');

  res.json({ success: true, claims });
});

/** Loads a pending claim and verifies the current user may review it. */
const loadClaimForReview = async (claimId, user) => {
  const claim = await Claim.findById(claimId).populate('report');
  if (!claim) throw new ApiError(404, 'Claim not found');
  if (!claim.report) throw new ApiError(404, 'The report for this claim no longer exists');
  if (!isOwnerOrAdmin(user, claim.report.reportedBy)) {
    throw new ApiError(403, 'Only the report owner or an admin can review this claim');
  }
  if (claim.status !== 'pending') throw new ApiError(400, `This claim is already ${claim.status}`);
  return claim;
};

// @route PUT /api/claims/:id/approve
export const approveClaim = asyncHandler(async (req, res) => {
  const claim = await loadClaimForReview(req.params.id, req.user);
  const report = claim.report;

  claim.status = 'approved';
  claim.reviewedBy = req.user._id;
  await claim.save();

  report.status = 'recovered';
  await report.save();

  // Every other pending claim on this report is automatically rejected
  const otherClaims = await Claim.find({ report: report._id, status: 'pending', _id: { $ne: claim._id } });
  if (otherClaims.length) {
    await Claim.updateMany(
      { _id: { $in: otherClaims.map((c) => c._id) } },
      { status: 'rejected', reviewedBy: req.user._id }
    );
  }

  // For a FOUND report the claimant is the owner; for a LOST report the claimant is the finder
  const isFoundReport = report.type === 'found';
  await RecoveryRecord.create({
    report: report._id,
    claim: claim._id,
    owner: isFoundReport ? claim.claimant : report.reportedBy,
    finder: isFoundReport ? report.reportedBy : claim.claimant,
    recoveredAt: new Date(),
  });

  await Notification.insertMany([
    {
      user: claim.claimant,
      type: 'claim_update',
      title: 'Your claim was approved',
      message: `Great news! Your claim for "${report.itemName}" was approved. Please coordinate the handover with the reporter.`,
      link: `/items/${report._id}`,
      relatedReport: report._id,
    },
    ...otherClaims.map((c) => ({
      user: c.claimant,
      type: 'claim_update',
      title: 'Your claim was rejected',
      message: `Another claim for "${report.itemName}" was verified, so your claim was closed.`,
      link: `/items/${report._id}`,
      relatedReport: report._id,
    })),
  ]);

  await claim.populate('claimant', USER_FIELDS);
  res.json({ success: true, message: 'Claim approved and item marked as recovered', claim });
});

// @route PUT /api/claims/:id/reject
export const rejectClaim = asyncHandler(async (req, res) => {
  const claim = await loadClaimForReview(req.params.id, req.user);
  const report = claim.report;

  claim.status = 'rejected';
  claim.reviewedBy = req.user._id;
  await claim.save();

  // Re-open the report when no pending claims remain
  const stillPending = await Claim.exists({ report: report._id, status: 'pending' });
  if (!stillPending && report.status === 'claimed') {
    report.status = 'open';
    await report.save();
  }

  await Notification.create({
    user: claim.claimant,
    type: 'claim_update',
    title: 'Your claim was rejected',
    message: `Your claim for "${report.itemName}" could not be verified by the reporter.`,
    link: `/items/${report._id}`,
    relatedReport: report._id,
  });

  await claim.populate('claimant', USER_FIELDS);
  res.json({ success: true, message: 'Claim rejected', claim });
});
