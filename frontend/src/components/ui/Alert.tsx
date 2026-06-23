import React from 'react';
import clsx from 'clsx';
import { AlertCircle, Check, Info, Flame, type LucideIcon } from '../icons';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Variant lookup                                                     */
/* ------------------------------------------------------------------ */

interface VariantConfig {
  wrapper: string;
  icon: LucideIcon;
  iconClass: string;
}

const VARIANT_MAP: Record<AlertVariant, VariantConfig> = {
  info: {
    wrapper: 'bg-info-light border-info/20 text-info-foreground',
    icon: Info,
    iconClass: 'text-info',
  },
  success: {
    wrapper: 'bg-success-light border-success/20 text-success-foreground',
    icon: Check,
    iconClass: 'text-success',
  },
  warning: {
    wrapper: 'bg-warning-light border-warning/20 text-warning-foreground',
    icon: Flame,
    iconClass: 'text-warning',
  },
  error: {
    wrapper: 'bg-error-light border-error/20 text-error-foreground',
    icon: AlertCircle,
    iconClass: 'text-error',
  },
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const Alert: React.FC<AlertProps> = ({
  variant = 'info',
  title,
  children,
  className,
}) => {
  const config = VARIANT_MAP[variant];
  const Icon = config.icon;

  return (
    <div
      role="alert"
      className={clsx(
        'flex gap-3 rounded-sm border p-4',
        config.wrapper,
        className,
      )}
    >
      <Icon
        className={clsx('h-5 w-5 shrink-0 mt-0.5', config.iconClass)}
        aria-hidden="true"
      />
      <div className="flex flex-col gap-1 text-sm">
        {title && <p className="font-medium">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
};

Alert.displayName = 'Alert';
