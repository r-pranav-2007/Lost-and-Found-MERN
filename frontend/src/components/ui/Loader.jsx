import { cn } from '../../utils/helpers';

const SIZES = {
  sm: 'h-5 w-5 border-2',
  md: 'h-10 w-10 border-[3px]',
  lg: 'h-14 w-14 border-4',
};

/**
 * <Loader />                        inline purple spinner
 * <Loader fullScreen label="..." /> centered overlay for page loads
 */
export default function Loader({ size = 'md', label, fullScreen = false, className }) {
  const spinner = (
    <div className={cn('flex flex-col items-center justify-center gap-4', className)} role="status">
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-brand-gradient opacity-30 blur-md" />
        <div
          className={cn(
            'relative animate-spin rounded-full border-primary-100 border-t-primary-600 border-r-accent-500',
            SIZES[size] || SIZES.md
          )}
        />
      </div>
      {label && <p className="text-sm font-semibold text-primary-700">{label}</p>}
      <span className="sr-only">Loading</span>
    </div>
  );

  if (fullScreen) {
    return <div className="flex min-h-screen items-center justify-center bg-surface">{spinner}</div>;
  }
  return spinner;
}
