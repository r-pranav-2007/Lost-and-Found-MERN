/**
 * Smart Matching Engine
 * ---------------------
 * Compares a report against OPEN reports of the OPPOSITE type and scores
 * each pair out of 100:
 *
 *   Category match ........................ 40
 *   Color match (case-insensitive, partial)  20
 *   Location keyword overlap .............. 20 (proportional)
 *   Date proximity ........................ 20 (≤7 days full, fades to 0 at 14 days)
 *   Name/description keyword bonus ........ up to 10
 *   ------------------------------------------------
 *   Total is capped at 100.
 */
import Report from '../models/Report.js';
import Notification from '../models/Notification.js';

export const MATCH_NOTIFY_THRESHOLD = 60;

const WEIGHTS = { category: 40, color: 20, location: 20, date: 20, keywordBonus: 10 };

const STOP_WORDS = new Set([
  'the', 'and', 'with', 'for', 'near', 'from', 'that', 'this', 'has', 'have', 'was', 'were',
  'its', 'item', 'some', 'very', 'into', 'inside', 'outside', 'left', 'found', 'lost', 'area',
  'floor', 'room', 'side', 'campus', 'about', 'around', 'there', 'had', 'one', 'not', 'are',
  'but', 'his', 'her', 'my', 'our', 'your', 'on', 'in', 'at', 'of', 'to', 'an', 'is', 'it',
]);

const DAY_MS = 24 * 60 * 60 * 1000;

const tokenize = (text = '', minLength = 3) =>
  new Set(
    String(text)
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length >= minLength && !STOP_WORDS.has(word))
  );

const overlapCount = (setA, setB) => [...setA].filter((word) => setB.has(word)).length;

const scoreCategory = (a, b) => (a.category === b.category ? WEIGHTS.category : 0);

const scoreColor = (a, b) => {
  const colorA = (a.color || '').trim().toLowerCase();
  const colorB = (b.color || '').trim().toLowerCase();
  if (!colorA || !colorB) return 0;
  if (colorA.includes(colorB) || colorB.includes(colorA)) return WEIGHTS.color;
  // e.g. "dark blue" vs "navy blue" share "blue"
  return overlapCount(tokenize(colorA, 3), tokenize(colorB, 3)) > 0 ? WEIGHTS.color : 0;
};

const scoreLocation = (a, b) => {
  // minLength 1 keeps short identifiers such as the "A" in "Block A"
  const locA = tokenize(a.location, 1);
  const locB = tokenize(b.location, 1);
  if (!locA.size || !locB.size) return 0;
  const ratio = overlapCount(locA, locB) / Math.min(locA.size, locB.size);
  return Math.round(ratio * WEIGHTS.location);
};

const scoreDate = (a, b) => {
  if (!a.date || !b.date) return 0;
  const diffDays = Math.abs(new Date(a.date) - new Date(b.date)) / DAY_MS;
  if (diffDays <= 7) return WEIGHTS.date;
  if (diffDays >= 14) return 0;
  return Math.round(WEIGHTS.date * ((14 - diffDays) / 7));
};

const scoreKeywords = (a, b) => {
  const wordsA = tokenize(`${a.itemName} ${a.description}`);
  const wordsB = tokenize(`${b.itemName} ${b.description}`);
  return Math.min(overlapCount(wordsA, wordsB) * 2, WEIGHTS.keywordBonus);
};

/** Scores two reports and returns the total plus a per-criterion breakdown. */
export const calculateMatchScore = (a, b) => {
  const breakdown = {
    category: scoreCategory(a, b),
    color: scoreColor(a, b),
    location: scoreLocation(a, b),
    date: scoreDate(a, b),
    keywords: scoreKeywords(a, b),
  };
  const total = Object.values(breakdown).reduce((sum, value) => sum + value, 0);
  return { score: Math.min(total, 100), breakdown };
};

/**
 * Finds potential matches for a report among open reports of the opposite type
 * (excluding the reporter's own reports), sorted by score descending.
 */
export const findMatches = async (report, { minScore = 20, limit = 10 } = {}) => {
  const reporterId = report.reportedBy?._id || report.reportedBy;

  const candidates = await Report.find({
    _id: { $ne: report._id },
    type: report.type === 'lost' ? 'found' : 'lost',
    status: 'open',
    reportedBy: { $ne: reporterId },
  })
    .populate('reportedBy', 'name avatar department')
    .lean();

  return candidates
    .map((candidate) => ({ report: candidate, ...calculateMatchScore(report, candidate) }))
    .filter((match) => match.score >= minScore)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit);
};

/**
 * Runs after a report is created: notifies the owner of the LOST report
 * whenever a strong match (score ≥ 60) is detected.
 */
export const runMatchingForNewReport = async (report) => {
  const matches = await findMatches(report, { minScore: MATCH_NOTIFY_THRESHOLD, limit: 20 });
  if (!matches.length) return [];

  const notifications = matches.map(({ report: other, score }) => {
    const lostReport = report.type === 'lost' ? report : other;
    const foundReport = report.type === 'found' ? report : other;
    const lostOwner = lostReport.reportedBy?._id || lostReport.reportedBy;

    return {
      user: lostOwner,
      type: 'match',
      title: `Possible match found (${score}%)`,
      message: `Possible match found (${score}%) for your ${lostReport.itemName}. Someone reported finding a similar item at ${foundReport.location}.`,
      link: `/items/${foundReport._id}`,
      relatedReport: lostReport._id,
    };
  });

  await Notification.insertMany(notifications);
  return matches;
};
