import { cn } from '../../utils/helpers';

/**
 * <Card hover padding={false} as="section">...</Card>
 * Base white card with purple-tinted shadow; `hover` adds the lift effect.
 */
export default function Card({ as: Component = 'div', hover = false, padding = true, className, children, ...props }) {
  return (
    <Component className={cn('card', hover && 'card-hover', !padding && '!p-0', className)} {...props}>
      {children}
    </Component>
  );
}

export function CardHeader({ title, subtitle, action, className }) {
  return (
    <div className={cn('mb-6 flex items-start justify-between gap-4', className)}>
      <div>
        <h3 className="text-lg font-bold text-primary-950">{title}</h3>
        {subtitle && <p className="mt-1 text-sm font-medium text-slate-500">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
