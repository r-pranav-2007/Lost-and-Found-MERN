import { cn } from '../../utils/helpers';

const VARIANTS = {
  lost: { className: 'badge-lost', dot: 'bg-rose-500', label: 'Lost' },
  found: { className: 'badge-found', dot: 'bg-emerald-500', label: 'Found' },
  open: { className: 'badge-open', dot: 'bg-amber-500', label: 'Open' },
  claimed: { className: 'badge-claimed', dot: 'bg-sky-500', label: 'Claimed' },
  recovered: { className: 'badge-recovered', dot: 'bg-emerald-500', label: 'Recovered' },
  pending: { className: 'badge-pending', dot: 'bg-amber-500', label: 'Pending' },
  approved: { className: 'badge-approved', dot: 'bg-emerald-500', label: 'Approved' },
  rejected: { className: 'badge-rejected', dot: 'bg-rose-500', label: 'Rejected' },
  admin: { className: 'badge-gradient', dot: 'bg-white', label: 'Admin' },
  student: { className: 'badge-purple', dot: 'bg-primary-500', label: 'Student' },
  purple: { className: 'badge-purple', dot: 'bg-primary-500', label: '' },
  gradient: { className: 'badge-gradient', dot: 'bg-white', label: '' },
  neutral: { className: 'badge-neutral', dot: 'bg-slate-400', label: '' },
};

/**
 * <Badge variant="lost" />           → "Lost" with a rose dot
 * <Badge variant="purple">Books</Badge>
 */
export default function Badge({ variant = 'purple', dot = true, icon: Icon, className, children }) {
  const config = VARIANTS[variant] || VARIANTS.purple;

  return (
    <span className={cn('badge', config.className, className)}>
      {Icon ? <Icon size={12} strokeWidth={2.5} /> : dot && <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />}
      {children ?? config.label}
    </span>
  );
}
