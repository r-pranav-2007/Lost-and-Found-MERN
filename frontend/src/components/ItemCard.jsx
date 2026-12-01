import { Link } from 'react-router-dom';
import { ArrowRight, Clock, MapPin } from 'lucide-react';
import { Badge } from './ui';
import Avatar from './Avatar';
import ItemImage from './ItemImage';
import { CATEGORY_STYLES } from '../utils/constants';
import { cn, timeAgo } from '../utils/helpers';

// Grid card for a single report; the whole card links to its details page
export default function ItemCard({ report, className }) {
  const CategoryIcon = (CATEGORY_STYLES[report.category] || CATEGORY_STYLES.Others).icon;

  return (
    <Link
      to={`/items/${report._id}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-surface-border bg-white shadow-card transition-all duration-300 ease-out',
        'hover:-translate-y-1.5 hover:border-primary-200 hover:shadow-card-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-300/50',
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-105">
          <ItemImage report={report} iconSize={52} />
        </div>
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <Badge variant={report.type} className="shadow-sm" />
          <Badge variant={report.status} className="shadow-sm" />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <Badge variant="purple" icon={CategoryIcon} className="self-start">
          {report.category}
        </Badge>

        <h3 className="mt-3 line-clamp-1 text-base font-bold text-primary-950 transition-colors group-hover:text-primary-700">
          {report.itemName}
        </h3>

        <div className="mt-3 space-y-2 text-sm font-medium text-slate-500">
          <p className="flex items-center gap-2">
            <MapPin size={15} className="shrink-0 text-primary-400" />
            <span className="truncate">{report.location}</span>
          </p>
          <p className="flex items-center gap-2">
            <Clock size={15} className="shrink-0 text-primary-400" />
            <span className="truncate">
              {report.type === 'lost' ? 'Lost' : 'Found'} {timeAgo(report.date)}
            </span>
          </p>
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-3 border-t border-primary-50 pt-4">
            <div className="flex min-w-0 items-center gap-2">
              <Avatar user={report.reportedBy} size="sm" />
              <span className="truncate text-xs font-semibold text-slate-600">
                {report.reportedBy?.name || 'Campus member'}
              </span>
            </div>
            <span className="flex shrink-0 -translate-x-1 items-center gap-1 text-xs font-bold text-primary-600 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
              View <ArrowRight size={14} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function ItemCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-surface-border bg-white shadow-card">
      <div className="aspect-[4/3] animate-pulse bg-gradient-to-br from-primary-100 to-primary-50" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-24 animate-pulse rounded-full bg-primary-100" />
        <div className="h-5 w-3/4 animate-pulse rounded-lg bg-primary-100" />
        <div className="h-4 w-1/2 animate-pulse rounded-lg bg-primary-50" />
        <div className="h-4 w-2/5 animate-pulse rounded-lg bg-primary-50" />
        <div className="flex items-center gap-2 border-t border-primary-50 pt-4">
          <div className="h-8 w-8 animate-pulse rounded-full bg-primary-100" />
          <div className="h-3 w-24 animate-pulse rounded-lg bg-primary-50" />
        </div>
      </div>
    </div>
  );
}
