import React from 'react';
import clsx from 'clsx';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: React.ReactNode;
}

/* ------------------------------------------------------------------ */
/*  Variant / size lookup maps                                         */
/* ------------------------------------------------------------------ */

const VARIANT_MAP: Record<ButtonVariant, string> = {
  primary:
    'bg-primary-600 text-white hover:bg-primary-700 focus-visible:ring-ring',
  secondary:
    'bg-surface border border-border text-foreground hover:bg-surface-raised focus-visible:ring-ring',
  ghost:
    'bg-transparent text-foreground hover:bg-surface-raised focus-visible:ring-ring',
  danger:
    'bg-error-light text-error-foreground border border-error/20 hover:bg-error/10 focus-visible:ring-error',
};

const SIZE_MAP: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm gap-1.5 rounded-sm',
  md: 'h-9 px-4 text-sm gap-2 rounded-sm',
  lg: 'h-10 px-5 text-base gap-2 rounded-md',
};

/* ------------------------------------------------------------------ */
/*  Spinner (inline)                                                   */
/* ------------------------------------------------------------------ */

const Spinner: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={clsx('animate-spin', className)}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
    />
  </svg>
);

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type="button"
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={clsx(
          'inline-flex items-center justify-center font-medium',
          'transition-colors duration-fast ease-out-expo',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          'disabled:pointer-events-none disabled:opacity-50',
          'select-none whitespace-nowrap',
          VARIANT_MAP[variant],
          SIZE_MAP[size],
          className,
        )}
        {...rest}
      >
        {loading && <Spinner className="h-4 w-4 shrink-0" />}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
