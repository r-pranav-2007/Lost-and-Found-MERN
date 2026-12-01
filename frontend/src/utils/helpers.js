import { SERVER_URL } from '../api/axios';

/** Turns a stored "/uploads/xyz.jpg" path into a full URL (returns '' when empty). */
export const getImageUrl = (path) => {
  if (!path) return '';
  if (/^https?:\/\//.test(path)) return path;
  return `${SERVER_URL}${path}`;
};

export const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';

export const timeAgo = (date) => {
  if (!date) return '';
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [unit, size] of units) {
    const value = Math.floor(seconds / size);
    if (value >= 1) return `${value} ${unit}${value > 1 ? 's' : ''} ago`;
  }
  return 'just now';
};

export const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

/**
 * Converts a free-text colour ("Navy Blue", "black") into a valid CSS colour.
 * Tries the full name first, then each word from the last; falls back to purple.
 */
export const colorToCss = (name = '') => {
  const supports = (value) => typeof CSS !== 'undefined' && CSS.supports('color', value);
  const compact = name.toLowerCase().replace(/\s+/g, '');
  if (compact && supports(compact)) return compact;
  const words = name.toLowerCase().split(/\s+/).filter(Boolean).reverse();
  return words.find(supports) || '#A78BFA';
};

/** yyyy-mm-dd in the user's local timezone (what <input type="date"> expects). */
export const toInputDate = (value = new Date()) => {
  const d = new Date(value);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** Local midnight of a yyyy-mm-dd string as ISO, so "today" is never a future UTC date for the API. */
export const localDateToISO = (yyyyMmDd) => new Date(`${yyyyMmDd}T00:00:00`).toISOString();

/** Extracts the score from titles like "Possible match found (85%)". */
export const parseMatchPercent = (text = '') => {
  const found = String(text).match(/\((\d{1,3})%\)/);
  return found ? Number(found[1]) : null;
};

/** Where clicking a notification should go (claim alerts open the review page). */
export const notificationLink = (notification) => {
  if (notification.type === 'claim') return '/dashboard/claims-received';
  return notification.link || '/dashboard/notifications';
};

/** Joins class names, skipping falsy values. */
export const cn = (...classes) => classes.filter(Boolean).join(' ');
