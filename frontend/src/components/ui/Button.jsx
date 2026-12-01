import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/helpers';

const VARIANTS = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  danger: 'btn-danger',
};

const SIZES = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
};

/**
 * <Button variant="primary|secondary|ghost|danger" size="sm|md|lg" icon={Plus} loading />
 * Pass `as={Link} to="/path"` to render a router link styled as a button.
 */
const Button = forwardRef(function Button(
  {
    as: Component = 'button',
    variant = 'primary',
    size = 'md',
    icon: Icon,
    iconRight: IconRight,
    loading = false,
    fullWidth = false,
    disabled,
    className,
    children,
    type,
    ...props
  },
  ref
) {
  const iconSize = size === 'sm' ? 14 : size === 'lg' ? 20 : 18;

  return (
    <Component
      ref={ref}
      type={Component === 'button' ? type || 'button' : undefined}
      disabled={Component === 'button' ? disabled || loading : undefined}
      className={cn(VARIANTS[variant], SIZES[size], fullWidth && 'w-full', className)}
      {...props}
    >
      {loading ? (
        <Loader2 size={iconSize} className="animate-spin" />
      ) : (
        Icon && <Icon size={iconSize} strokeWidth={2.25} />
      )}
      {children}
      {IconRight && !loading && <IconRight size={iconSize} strokeWidth={2.25} />}
    </Component>
  );
});

export default Button;
