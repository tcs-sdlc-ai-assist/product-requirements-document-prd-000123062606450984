import React from 'react';
import * as RadixScrollArea from '@radix-ui/react-scroll-area';
import clsx from 'clsx';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface ScrollAreaProps {
  children: React.ReactNode;
  className?: string;
  /** Optional max-height constraint (CSS value, e.g. '400px'). */
  maxHeight?: string;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(
  ({ children, className, maxHeight }, ref) => (
    <RadixScrollArea.Root
      className={clsx('overflow-hidden', className)}
      style={maxHeight ? { maxHeight } : undefined}
    >
      <RadixScrollArea.Viewport
        ref={ref}
        className="h-full w-full rounded-[inherit]"
      >
        {children}
      </RadixScrollArea.Viewport>

      {/* Vertical scrollbar */}
      <RadixScrollArea.Scrollbar
        orientation="vertical"
        className={clsx(
          'flex touch-none select-none p-0.5',
          'transition-colors duration-fast',
          'w-2.5 border-l border-l-transparent',
          'hover:bg-surface-raised',
        )}
      >
        <RadixScrollArea.Thumb
          className={clsx(
            'relative flex-1 rounded-pill bg-border',
            'before:absolute before:left-1/2 before:top-1/2',
            'before:h-full before:min-h-[44px] before:w-full before:min-w-[44px]',
            'before:-translate-x-1/2 before:-translate-y-1/2',
          )}
        />
      </RadixScrollArea.Scrollbar>

      {/* Horizontal scrollbar */}
      <RadixScrollArea.Scrollbar
        orientation="horizontal"
        className={clsx(
          'flex touch-none select-none flex-col p-0.5',
          'transition-colors duration-fast',
          'h-2.5 border-t border-t-transparent',
          'hover:bg-surface-raised',
        )}
      >
        <RadixScrollArea.Thumb
          className={clsx(
            'relative flex-1 rounded-pill bg-border',
            'before:absolute before:left-1/2 before:top-1/2',
            'before:h-full before:min-h-[44px] before:w-full before:min-w-[44px]',
            'before:-translate-x-1/2 before:-translate-y-1/2',
          )}
        />
      </RadixScrollArea.Scrollbar>

      <RadixScrollArea.Corner />
    </RadixScrollArea.Root>
  ),
);

ScrollArea.displayName = 'ScrollArea';
