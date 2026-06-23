import React from 'react';
import * as ToastPrimitive from '@radix-ui/react-toast';
import clsx from 'clsx';
import { X, Check, AlertCircle, Info, Flame } from '../icons';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type ToastVariant = 'default' | 'success' | 'error' | 'warning';

export interface ToastProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  variant?: ToastVariant;
  action?: {
    label: string;
    onClick: () => void;
  };
  /** Duration in ms before auto-dismiss. 0 = persistent. */
  duration?: number;
}

/* ------------------------------------------------------------------ */
/*  Variant lookup                                                     */
/* ------------------------------------------------------------------ */

interface VariantConfig {
  wrapper: string;
  icon: React.FC<{ className?: string }>;
  iconClass: string;
}

const VARIANT_MAP: Record<ToastVariant, VariantConfig> = {
  default: {
    wrapper: 'border-border bg-surface text-foreground',
    icon: Info,
    iconClass: 'text-foreground-muted',
  },
  success: {
    wrapper: 'border-success/20 bg-success-light text-success-foreground',
    icon: Check,
    iconClass: 'text-success',
  },
  error: {
    wrapper: 'border-error/20 bg-error-light text-error-foreground',
    icon: AlertCircle,
    iconClass: 'text-error',
  },
  warning: {
    wrapper: 'border-warning/20 bg-warning-light text-warning-foreground',
    icon: Flame,
    iconClass: 'text-warning',
  },
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const Toast: React.FC<ToastProps> = ({
  open,
  onOpenChange,
  title,
  description,
  variant = 'default',
  action,
  duration = 5000,
}) => {
  const config = VARIANT_MAP[variant];
  const Icon = config.icon;

  return (
    <ToastPrimitive.Root
      open={open}
      onOpenChange={onOpenChange}
      duration={duration || undefined}
      className={clsx(
        'group pointer-events-auto relative flex w-full items-start gap-3 rounded-md border p-4',
        'shadow-[var(--shadow-overlay)]',
        'data-[state=open]:animate-in data-[state=open]:slide-in-from-top-full data-[state=open]:fade-in-0',
        'data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right-full data-[state=closed]:fade-out-0',
        'data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)]',
        'data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-transform',
        'data-[swipe=end]:animate-out data-[swipe=end]:slide-out-to-right-full',
        config.wrapper,
      )}
    >
      <Icon
        className={clsx('h-5 w-5 shrink-0 mt-0.5', config.iconClass)}
        aria-hidden="true"
      />

      <div className="flex flex-1 flex-col gap-1">
        <ToastPrimitive.Title className="text-sm font-medium">
          {title}
        </ToastPrimitive.Title>
        {description && (
          <ToastPrimitive.Description className="text-sm opacity-80">
            {description}
          </ToastPrimitive.Description>
        )}
      </div>

      {action && (
        <ToastPrimitive.Action asChild altText={action.label}>
          <button
            type="button"
            onClick={action.onClick}
            className={clsx(
              'inline-flex h-8 shrink-0 items-center justify-center rounded-sm px-3',
              'text-xs font-medium',
              'border border-border bg-transparent hover:bg-surface-raised',
              'transition-colors duration-fast',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            )}
          >
            {action.label}
          </button>
        </ToastPrimitive.Action>
      )}

      <ToastPrimitive.Close
        className={clsx(
          'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm',
          'text-foreground-muted hover:text-foreground hover:bg-surface-raised',
          'transition-colors duration-fast',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        )}
        aria-label="Dismiss"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
};

Toast.displayName = 'Toast';

/* ------------------------------------------------------------------ */
/*  Viewport — mount once at app root                                  */
/* ------------------------------------------------------------------ */

export const ToastViewport: React.FC<{ className?: string }> = ({
  className,
}) => (
  <ToastPrimitive.Viewport
    className={clsx(
      'fixed top-0 right-0 z-[100] flex max-h-screen w-full flex-col-reverse gap-2 p-4 sm:max-w-[420px]',
      className,
    )}
  />
);

ToastViewport.displayName = 'ToastViewport';

/* ------------------------------------------------------------------ */
/*  Provider re-export for convenience                                 */
/* ------------------------------------------------------------------ */

export const ToastProvider = ToastPrimitive.Provider;
