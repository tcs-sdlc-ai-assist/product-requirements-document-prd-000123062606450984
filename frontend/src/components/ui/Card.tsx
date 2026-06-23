import React from 'react';
import clsx from 'clsx';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type CardPadding = 'sm' | 'md' | 'lg';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: CardPadding;
  children: React.ReactNode;
}

/* ------------------------------------------------------------------ */
/*  Padding lookup                                                     */
/* ------------------------------------------------------------------ */

const PADDING_MAP: Record<CardPadding, string> = {
  sm: 'p-3',
  md: 'p-5',
  lg: 'p-7',
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ padding = 'md', className, children, ...rest }, ref) => (
    <div
      ref={ref}
      className={clsx(
        'bg-surface border border-border rounded-md',
        PADDING_MAP[padding],
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  ),
);

Card.displayName = 'Card';
