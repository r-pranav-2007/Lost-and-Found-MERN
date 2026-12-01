import { forwardRef, useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/helpers';

/**
 * <Select label="Category" options={['Bags', 'Books']} placeholder="Choose..." />
 * Options may be strings or { value, label } objects.
 */
const Select = forwardRef(function Select(
  { label, options = [], placeholder, error, hint, icon: Icon, className, containerClassName, id, ...props },
  ref
) {
  const generatedId = useId();
  const selectId = id || generatedId;

  return (
    <div className={containerClassName}>
      {label && (
        <label htmlFor={selectId} className="label">
          {label}
          {props.required && <span className="ml-0.5 text-accent-500">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-primary-400" />
        )}
        <select
          ref={ref}
          id={selectId}
          aria-invalid={Boolean(error)}
          className={cn('input cursor-pointer appearance-none pr-11', Icon && 'pl-11', error && 'input-error', className)}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => {
            const value = typeof option === 'string' ? option : option.value;
            const text = typeof option === 'string' ? option : option.label;
            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
        </select>
        <ChevronDown
          size={18}
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-primary-500"
        />
      </div>
      {error ? <p className="field-error">{error}</p> : hint && <p className="field-hint">{hint}</p>}
    </div>
  );
});

export default Select;
