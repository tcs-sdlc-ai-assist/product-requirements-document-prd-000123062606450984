import React from 'react';
import * as RadixLabel from '@radix-ui/react-label';
import clsx from 'clsx';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface LabelProps
  extends React.ComponentPropsWithoutRef<typeof RadixLabel.Root> {
  required?: boolean;
  children: React.ReactNode;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ required, className, children, ...rest }, ref) => (
    <RadixLabel.Root
      ref={ref}
      className={clsx(
        'text-sm font-medium text-foreground select-none',
        className,
      )}
      {...rest}
    >
      {children}
      {required && (
        <span className="ml-0.5 text-error" aria-hidden="true">
          *
        </span>
      )}
    </RadixLabel.Root>
  ),
);

Label.displayName = 'Label';
