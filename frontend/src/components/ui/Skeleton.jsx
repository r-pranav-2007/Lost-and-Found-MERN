import { cn } from '../../utils/helpers';

// Pulsing lavender placeholder block
export default function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-lg bg-primary-100/80', className)} />;
}

// Placeholder rows for data tables
export function TableSkeleton({ rows = 5, columns = 5 }) {
  return (
    <div className="divide-y divide-primary-50">
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="flex items-center gap-6 px-6 py-4">
          <Skeleton className="h-10 w-10 shrink-0 rounded-xl" />
          {Array.from({ length: columns - 1 }, (_, c) => (
            <Skeleton key={c} className={cn('h-4 flex-1', c === 0 && 'max-w-[180px]')} />
          ))}
        </div>
      ))}
    </div>
  );
}

// Placeholder grid matching StatCard dimensions
export function StatCardSkeleton() {
  return (
    <div className="card">
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-3 w-28" />
        </div>
        <Skeleton className="h-12 w-12 rounded-xl" />
      </div>
    </div>
  );
}

// Placeholder for list rows (notifications, claims, activity)
export function ListSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-start gap-4">
          <Skeleton className="h-11 w-11 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2 pt-1">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-4/5" />
          </div>
        </div>
      ))}
    </div>
  );
}
