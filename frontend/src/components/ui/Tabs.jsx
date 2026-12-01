import { cn } from '../../utils/helpers';

/**
 * Segmented tabs: <Tabs value={tab} onChange={setTab} options={[{ value: 'all', label: 'All', count: 4 }]} />
 */
export default function Tabs({ options, value, onChange, className }) {
  return (
    <div
      role="tablist"
      className={cn('inline-flex max-w-full overflow-x-auto rounded-xl bg-primary-50 p-1 ring-1 ring-primary-100', className)}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-all duration-200',
              active ? 'bg-brand-gradient text-white shadow-glow' : 'text-primary-700 hover:bg-white'
            )}
          >
            {option.icon && <option.icon size={15} />}
            {option.label}
            {option.count !== undefined && (
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[11px] font-extrabold',
                  active ? 'bg-white/25 text-white' : 'bg-white text-primary-600'
                )}
              >
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Pill filter chips: <ChipGroup value={status} onChange={setStatus} options={[{ value: '', label: 'Any' }]} />
 */
export function ChipGroup({ options, value, onChange, className }) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value || 'all'}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all duration-200',
              active
                ? 'border-primary-600 bg-primary-600 text-white shadow-soft'
                : 'border-primary-200 bg-white text-primary-700 hover:border-primary-400 hover:bg-primary-50'
            )}
          >
            {option.dot && <span className={cn('h-1.5 w-1.5 rounded-full', active ? 'bg-white' : option.dot)} />}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
