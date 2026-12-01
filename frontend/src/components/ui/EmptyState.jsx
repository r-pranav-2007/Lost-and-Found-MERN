import { Inbox } from 'lucide-react';
import { cn } from '../../utils/helpers';

/**
 * <EmptyState icon={Search} title="No items found" description="Try other filters" action={<Button>Reset</Button>} />
 */
export default function EmptyState({ icon: Icon = Inbox, title, description, action, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary-200 bg-white/60 px-6 py-16 text-center animate-fade-in',
        className
      )}
    >
      <div className="relative mb-6">
        <div className="absolute inset-0 rounded-full bg-brand-gradient opacity-25 blur-xl" />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-glow">
          <Icon size={28} strokeWidth={2} />
        </div>
      </div>
      <h3 className="text-lg font-bold text-primary-950">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm font-medium text-slate-500">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
