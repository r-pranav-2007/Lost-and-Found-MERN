import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { cn } from '../utils/helpers';

// Brand mark: gradient icon tile + "FindIt" wordmark (light variant for dark backgrounds)
export default function Logo({ light = false, className }) {
  return (
    <Link to="/" className={cn('group inline-flex items-center gap-2.5', className)} aria-label="FindIt home">
      <span
        className={cn(
          'flex h-10 w-10 items-center justify-center rounded-xl text-white transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105',
          light ? 'bg-white/15 ring-1 ring-white/30 backdrop-blur' : 'bg-brand-gradient shadow-glow'
        )}
      >
        <Search size={20} strokeWidth={2.75} />
      </span>
      <span className={cn('text-2xl font-extrabold tracking-tight', light ? 'text-white' : 'gradient-text')}>
        FindIt
      </span>
    </Link>
  );
}
