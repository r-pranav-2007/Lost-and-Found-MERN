import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '../../utils/helpers';

const SIZES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

/**
 * <Modal isOpen={open} onClose={() => setOpen(false)} title="Claim item" footer={<Button>Submit</Button>}>
 *   ...content
 * </Modal>
 */
export default function Modal({ isOpen, onClose, title, description, icon: Icon, size = 'md', footer, children }) {
  // Close on Escape and lock background scroll while open
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => event.key === 'Escape' && onClose?.();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-primary-950/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />

      <div
        className={cn(
          'relative max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-surface-border bg-white shadow-card-hover animate-scale-in',
          SIZES[size] || SIZES.md
        )}
      >
        <div className="h-1.5 w-full bg-brand-gradient" />

        <div className="flex items-start gap-4 p-6 pb-0">
          {Icon && (
            <div className="icon-box">
              <Icon size={22} />
            </div>
          )}
          <div className="min-w-0 flex-1">
            {title && <h2 className="text-xl font-bold text-primary-950">{title}</h2>}
            {description && <p className="mt-1 text-sm font-medium text-slate-500">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-primary-50 hover:text-primary-700"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">{children}</div>

        {footer && (
          <div className="flex flex-col-reverse gap-3 border-t border-primary-50 bg-primary-50/40 px-6 py-4 sm:flex-row sm:justify-end">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
