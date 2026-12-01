import { forwardRef, useId } from 'react';
import { cn } from '../../utils/helpers';

/**
 * <Input label="Email" icon={Mail} error="Required" hint="We never share it" />
 * <Input multiline rows={4} label="Description" />
 * <Input rightElement={<button>Show</button>} />  (content pinned to the right edge)
 */
const Input = forwardRef(function Input(
  {
    label,
    error,
    hint,
    icon: Icon,
    rightElement,
    multiline = false,
    rows = 4,
    className,
    containerClassName,
    id,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const Field = multiline ? 'textarea' : 'input';

  return (
    <div className={containerClassName}>
      {label && (
        <label htmlFor={inputId} className="label">
          {label}
          {props.required && <span className="ml-0.5 text-accent-500">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            size={18}
            className={cn(
              'pointer-events-none absolute left-4 text-primary-400',
              multiline ? 'top-3.5' : 'top-1/2 -translate-y-1/2'
            )}
          />
        )}
        <Field
          ref={ref}
          id={inputId}
          rows={multiline ? rows : undefined}
          aria-invalid={Boolean(error)}
          className={cn(
            'input',
            Icon && 'pl-11',
            rightElement && 'pr-12',
            multiline && 'resize-none',
            error && 'input-error',
            className
          )}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center">{rightElement}</div>
        )}
      </div>
      {error ? <p className="field-error">{error}</p> : hint && <p className="field-hint">{hint}</p>}
    </div>
  );
});

export default Input;
