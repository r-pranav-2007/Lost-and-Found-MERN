import { cn } from '../utils/helpers';

// Eyebrow chip + title + subtitle used to open every landing page section
export default function SectionHeader({ eyebrow, title, subtitle, align = 'center', action, className }) {
  const centered = align === 'center';

  return (
    <div
      className={cn(
        'mb-12 flex flex-col gap-6',
        centered ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between',
        className
      )}
    >
      <div className={cn(centered && 'max-w-2xl')}>
        {eyebrow && (
          <span className="mb-4 inline-flex items-center rounded-full bg-primary-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary-700">
            {eyebrow}
          </span>
        )}
        <h2 className="section-title text-balance">{title}</h2>
        {subtitle && <p className="section-subtitle text-balance">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
