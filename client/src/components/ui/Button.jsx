import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

const VARIANTS = {
  primary:
    'bg-brand-700 text-white shadow-sm hover:bg-brand-800 focus-visible:ring-brand-300/60',
  dark: 'bg-ink text-paper hover:bg-ink-soft focus-visible:ring-ink/25',
  secondary:
    'border border-line bg-white text-ink hover:border-ink/25 hover:bg-paper focus-visible:ring-ink/10',
  ghost: 'text-ink-soft hover:bg-ink/[0.06] hover:text-ink focus-visible:ring-ink/10',
  accent:
    'bg-accent text-white shadow-sm hover:bg-accent-dark focus-visible:ring-accent/30',
  danger: 'bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-300/50',
  'danger-ghost':
    'border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 focus-visible:ring-rose-200',
  light:
    'border border-white/20 bg-white text-ink hover:bg-paper focus-visible:ring-white/30',
  'outline-light':
    'border border-white/25 text-white hover:bg-white/10 focus-visible:ring-white/30',
};

const SIZES = {
  xs: 'h-8 gap-1.5 px-3 text-xs',
  sm: 'h-9 gap-1.5 px-3.5 text-[13px]',
  md: 'h-11 gap-2 px-5 text-sm',
  lg: 'h-12 gap-2 px-6 text-[15px]',
  icon: 'h-10 w-10 p-0',
  'icon-sm': 'h-8 w-8 p-0',
};

export const buttonStyles = ({ variant = 'primary', size = 'md', className } = {}) =>
  cn(
    'inline-flex select-none items-center justify-center whitespace-nowrap rounded-full font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-4 disabled:pointer-events-none disabled:opacity-55',
    VARIANTS[variant] || VARIANTS.primary,
    SIZES[size] || SIZES.md,
    className,
  );

export const Button = forwardRef(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      loading = false,
      icon: Icon,
      iconRight: IconRight,
      className,
      type = 'button',
      disabled,
      ...props
    },
    ref,
  ) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={buttonStyles({ variant, size, className })}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        Icon && <Icon className="h-4 w-4" aria-hidden="true" />
      )}
      {children}
      {IconRight && !loading && <IconRight className="h-4 w-4" aria-hidden="true" />}
    </button>
  ),
);

Button.displayName = 'Button';
