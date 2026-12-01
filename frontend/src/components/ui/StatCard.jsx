import { TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '../../utils/helpers';

const GRADIENTS = {
  purple: 'bg-brand-gradient shadow-glow',
  rose: 'bg-gradient-to-br from-rose-500 to-pink-500 shadow-[0_8px_24px_-6px_rgba(244,63,94,0.55)]',
  emerald: 'bg-gradient-to-br from-emerald-500 to-teal-500 shadow-[0_8px_24px_-6px_rgba(16,185,129,0.55)]',
  amber: 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-[0_8px_24px_-6px_rgba(245,158,11,0.55)]',
  sky: 'bg-gradient-to-br from-sky-500 to-indigo-500 shadow-[0_8px_24px_-6px_rgba(14,165,233,0.55)]',
};

/**
 * <StatCard icon={Package} label="Total Reports" value={128} trend="+12% this month" color="purple" />
 * `trendUp={false}` renders the trend in rose with a downward arrow.
 */
export default function StatCard({ icon: Icon, label, value, trend, trendUp = true, color = 'purple', className }) {
  const TrendIcon = trendUp ? TrendingUp : TrendingDown;

  return (
    <div className={cn('card card-hover group relative overflow-hidden', className)}>
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand-gradient-soft blur-2xl transition-transform duration-500 group-hover:scale-125" />
      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-primary-950">{value ?? '—'}</p>
          {trend && (
            <p
              className={cn(
                'mt-2 inline-flex items-center gap-1 text-xs font-bold',
                trendUp ? 'text-emerald-600' : 'text-rose-500'
              )}
            >
              <TrendIcon size={14} strokeWidth={2.5} />
              {trend}
            </p>
          )}
        </div>
        {Icon && (
          <div
            className={cn(
              'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3',
              GRADIENTS[color] || GRADIENTS.purple
            )}
          >
            <Icon size={22} strokeWidth={2.25} />
          </div>
        )}
      </div>
    </div>
  );
}
