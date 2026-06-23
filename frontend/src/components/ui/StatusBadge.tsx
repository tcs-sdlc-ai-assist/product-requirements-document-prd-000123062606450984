import React from 'react';
import clsx from 'clsx';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type BadgeVariant =
  | 'default'
  | 'info'
  | 'success'
  | 'warning'
  | 'error';

export interface StatusBadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Variant lookup                                                     */
/* ------------------------------------------------------------------ */

const VARIANT_MAP: Record<BadgeVariant, string> = {
  default:
    'bg-surface-raised text-foreground-muted border border-border',
  info:
    'bg-info-light text-info-foreground border border-info/20',
  success:
    'bg-success-light text-success-foreground border border-success/20',
  warning:
    'bg-warning-light text-warning-foreground border border-warning/20',
  error:
    'bg-error-light text-error-foreground border border-error/20',
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  variant = 'default',
  children,
  className,
}) => (
  <span
    role="status"
    className={clsx(
      'inline-flex items-center rounded-pill px-2 py-0.5 text-xs font-medium',
      VARIANT_MAP[variant],
      className,
    )}
  >
    {children}
  </span>
);

StatusBadge.displayName = 'StatusBadge';
