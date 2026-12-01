import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowDownUp, CircleDot, FilePlus2, LayoutGrid, RotateCcw, Search, SearchX, X } from 'lucide-react';
import { toast } from 'react-toastify';
import api, { getErrorMessage } from '../api/axios';
import useDebounce from '../hooks/useDebounce';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { Button, Card, EmptyState, Input, Select } from '../components/ui';
import ItemCard, { ItemCardSkeleton } from '../components/ItemCard';
import Pagination from '../components/Pagination';
import { CATEGORIES } from '../utils/constants';
import { cn } from '../utils/helpers';

const PAGE_SIZE = 12;

const TYPE_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'lost', label: 'Lost' },
  { value: 'found', label: 'Found' },
];

const STATUS_OPTIONS = [
  { value: 'open', label: 'Open' },
  { value: 'claimed', label: 'Claimed' },
  { value: 'recovered', label: 'Recovered' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
];

export default function Browse() {
  useDocumentTitle('Browse Items');
  const [params, setParams] = useSearchParams();

  // The URL is the single source of truth for filters
  const search = params.get('search') || '';
  const type = params.get('type') || '';
  const category = params.get('category') || '';
  const status = params.get('status') || '';
  const sort = params.get('sort') || 'newest';
  const page = Math.max(Number(params.get('page')) || 1, 1);

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput, 400);

  const [reports, setReports] = useState([]);
  const [meta, setMeta] = useState({ total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);

  /** Updates query params; any filter change resets to page 1. */
  const updateParams = (changes, { resetPage = true, replace = false } = {}) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined || (key === 'sort' && value === 'newest')) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    if (resetPage) next.delete('page');
    setParams(next, { replace });
  };

  // Keep the input in sync when the URL changes from elsewhere (e.g. back button, footer links)
  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  // Push the debounced search text into the URL
  useEffect(() => {
    if (debouncedSearch.trim() !== search) updateParams({ search: debouncedSearch.trim() }, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Fetch whenever the query string changes
  const queryKey = params.toString();
  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    api
      .get('/reports', {
        params: {
          search: search || undefined,
          type: type || undefined,
          category: category || undefined,
          status: status || undefined,
          sort,
          page,
          limit: PAGE_SIZE,
        },
      })
      .then(({ data }) => {
        if (cancelled) return;
        setReports(data.reports);
        setMeta({ total: data.total, pages: data.pages });
      })
      .catch((error) => {
        if (!cancelled) toast.error(getErrorMessage(error, 'Could not load items'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey]);

  const hasFilters = Boolean(search || type || category || status || sort !== 'newest');

  const clearFilters = () => {
    setSearchInput('');
    setParams(new URLSearchParams());
  };

  const goToPage = (nextPage) => {
    updateParams({ page: nextPage === 1 ? '' : nextPage }, { resetPage: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const from = meta.total ? (page - 1) * PAGE_SIZE + 1 : 0;
  const to = Math.min(page * PAGE_SIZE, meta.total);

  return (
    <div className="page-container">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary-700">
            <LayoutGrid size={13} /> Browse
          </span>
          <h1 className="section-title">
            Lost &amp; Found <span className="gradient-text">Items</span>
          </h1>
          <p className="section-subtitle">
            {loading ? 'Searching campus reports...' : (
              <>
                <span className="font-bold text-primary-700">{meta.total}</span>{' '}
                {meta.total === 1 ? 'item' : 'items'} found
                {hasFilters && ' for your filters'}
              </>
            )}
          </p>
        </div>
        <Button as={Link} to="/report" icon={FilePlus2}>
          Report an Item
        </Button>
      </div>

      {/* Filter bar */}
      <Card className="mb-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <Input
            icon={Search}
            placeholder="Search by item name, description or location..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            containerClassName="flex-1"
            aria-label="Search items"
            rightElement={
              searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-primary-50 hover:text-primary-700"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )
            }
          />

          <div className="inline-flex rounded-xl bg-primary-50 p-1 ring-1 ring-primary-100" role="tablist" aria-label="Item type">
            {TYPE_OPTIONS.map((option) => {
              const active = type === option.value;
              return (
                <button
                  key={option.label}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => updateParams({ type: option.value })}
                  className={cn(
                    'flex-1 rounded-lg px-5 py-2.5 text-sm font-bold transition-all duration-200 lg:flex-none',
                    active ? 'bg-brand-gradient text-white shadow-glow' : 'text-primary-700 hover:bg-white'
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_auto]">
          <Select
            icon={LayoutGrid}
            aria-label="Category"
            placeholder="All categories"
            options={CATEGORIES}
            value={category}
            onChange={(e) => updateParams({ category: e.target.value })}
          />
          <Select
            icon={CircleDot}
            aria-label="Status"
            placeholder="Any status"
            options={STATUS_OPTIONS}
            value={status}
            onChange={(e) => updateParams({ status: e.target.value })}
          />
          <Select
            icon={ArrowDownUp}
            aria-label="Sort"
            options={SORT_OPTIONS}
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value })}
          />
          <Button
            variant="secondary"
            icon={RotateCcw}
            onClick={clearFilters}
            disabled={!hasFilters}
            className="h-[46px] sm:col-span-3 lg:col-span-1"
          >
            Clear filters
          </Button>
        </div>
      </Card>

      {/* Results */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <ItemCardSkeleton key={i} />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No items match your filters"
          description="Try a different keyword, widen your filters, or report the item yourself so others can help."
          action={
            <div className="flex flex-col gap-3 sm:flex-row">
              {hasFilters && (
                <Button variant="secondary" icon={RotateCcw} onClick={clearFilters}>
                  Clear filters
                </Button>
              )}
              <Button as={Link} to="/report" icon={FilePlus2}>
                Report an Item
              </Button>
            </div>
          }
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {reports.map((report) => (
              <ItemCard key={report._id} report={report} className="animate-fade-in" />
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center gap-4">
            <Pagination page={page} pages={meta.pages} onChange={goToPage} />
            <p className="text-sm font-medium text-slate-500">
              Showing <span className="font-bold text-primary-700">{from}</span>–
              <span className="font-bold text-primary-700">{to}</span> of{' '}
              <span className="font-bold text-primary-700">{meta.total}</span> items
            </p>
          </div>
        </>
      )}
    </div>
  );
}
