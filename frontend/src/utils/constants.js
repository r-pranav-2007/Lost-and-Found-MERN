import {
  Backpack,
  BookOpen,
  FileText,
  Package,
  Shirt,
  Smartphone,
  Wallet,
  Watch,
} from 'lucide-react';

export const CATEGORIES = [
  'Electronics',
  'Accessories',
  'Documents',
  'Bags',
  'Books',
  'Clothing',
  'Wallets',
  'Others',
];

export const LOCATIONS = [
  'Central Library',
  'Canteen',
  'Block A',
  'Block B',
  'Auditorium',
  'Sports Complex',
  'Parking Lot',
  'Computer Lab',
  'Hostel',
];

// Quick-pick colour chips on the Report Item form (name → swatch)
export const COLOR_SWATCHES = [
  { name: 'Black', hex: '#111827' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Blue', hex: '#2563EB' },
  { name: 'Red', hex: '#DC2626' },
  { name: 'Green', hex: '#16A34A' },
  { name: 'Grey', hex: '#9CA3AF' },
  { name: 'Brown', hex: '#92400E' },
  { name: 'Silver', hex: '#CBD5E1' },
  { name: 'Pink', hex: '#EC4899' },
  { name: 'Yellow', hex: '#FACC15' },
];

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Categorical chart colours (fixed order, never cycled). Violet & fuchsia lead;
 * other hues are interleaved so adjacent donut slices stay distinguishable for
 * colour-blind viewers (validated: lightness, chroma, contrast pass; CVD ΔE 6.5
 * → slices also carry white gaps and a labelled legend with counts).
 */
export const CHART_COLORS = ['#7C3AED', '#D97706', '#C026D3', '#0891B2', '#DB2777', '#4F46E5', '#65A30D', '#A855F7'];

export const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Business Administration',
  'Commerce',
  'Arts & Humanities',
  'Science',
  'Other',
];

// Icon + gradient used for the category-based image placeholder
export const CATEGORY_STYLES = {
  Electronics: { icon: Smartphone, gradient: 'from-violet-500 to-indigo-500' },
  Accessories: { icon: Watch, gradient: 'from-fuchsia-500 to-pink-500' },
  Documents: { icon: FileText, gradient: 'from-sky-500 to-blue-600' },
  Bags: { icon: Backpack, gradient: 'from-amber-400 to-orange-500' },
  Books: { icon: BookOpen, gradient: 'from-emerald-400 to-teal-500' },
  Clothing: { icon: Shirt, gradient: 'from-rose-400 to-pink-500' },
  Wallets: { icon: Wallet, gradient: 'from-purple-600 to-fuchsia-500' },
  Others: { icon: Package, gradient: 'from-slate-400 to-slate-600' },
};
