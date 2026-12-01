import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../utils/helpers';

// Page list with ellipses, e.g. 1 … 4 5 6 … 12
const buildPages = (page, pages) => {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const set = new Set([1, pages, page - 1, page, page + 1]);
  const sorted = [...set].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? ['…', p] : [p]));
};

export default function Pagination({ page, pages, onChange, className }) {
  if (pages <= 1) return null;

  const arrowClass =
    'flex h-10 w-10 items-center justify-center rounded-xl border border-primary-200 bg-white text-primary-700 transition-all hover:border-primary-400 hover:bg-primary-50 disabled:pointer-events-none disabled:opacity-40';

  return (
    <nav className={cn('flex items-center justify-center gap-2', className)} aria-label="Pagination">
      <button type="button" className={arrowClass} onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
        <ChevronLeft size={18} />
      </button>

      {buildPages(page, pages).map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className="px-1 text-sm font-bold text-slate-400">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={cn(
              'h-10 min-w-10 rounded-xl px-3 text-sm font-bold transition-all',
              p === page
                ? 'bg-brand-gradient text-white shadow-glow'
                : 'border border-primary-200 bg-white text-primary-700 hover:border-primary-400 hover:bg-primary-50'
            )}
          >
            {p}
          </button>
        )
      )}

      <button type="button" className={arrowClass} onClick={() => onChange(page + 1)} disabled={page >= pages} aria-label="Next page">
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}
