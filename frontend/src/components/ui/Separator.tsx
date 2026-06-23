import React from 'react';
import * as RadixSeparator from '@radix-ui/react-separator';
import clsx from 'clsx';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface SeparatorProps
  extends React.ComponentPropsWithoutRef<typeof RadixSeparator.Root> {
  orientation?: 'horizontal' | 'vertical';
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  ({ orientation = 'horizontal', className, ...rest }, ref) => (
    <RadixSeparator.Root
      ref={ref as React.Ref<HTMLDivElement>}
      decorative
      orientation={orientation}
      className={clsx(
        'shrink-0 bg-border',
        orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px',
        className,
      )}
      {...rest}
    />
  ),
);

Separator.displayName = 'Separator';
