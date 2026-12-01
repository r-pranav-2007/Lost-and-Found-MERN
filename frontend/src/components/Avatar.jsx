import { useState } from 'react';
import { cn, getImageUrl, getInitials } from '../utils/helpers';

const SIZES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
  xl: 'h-20 w-20 text-2xl',
};

// User photo, or gradient circle with initials when there is no avatar
export default function Avatar({ user, size = 'md', className }) {
  const [failed, setFailed] = useState(false);
  const src = getImageUrl(user?.avatar);
  const base = cn('shrink-0 rounded-full ring-2 ring-white', SIZES[size] || SIZES.md, className);

  if (src && !failed) {
    return (
      <img src={src} alt={user?.name || 'User'} onError={() => setFailed(true)} className={cn(base, 'object-cover')} />
    );
  }

  return (
    <span className={cn(base, 'inline-flex items-center justify-center bg-brand-gradient font-bold text-white')}>
      {getInitials(user?.name) || '?'}
    </span>
  );
}
