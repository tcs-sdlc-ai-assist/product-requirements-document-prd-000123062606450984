import React from 'react';
import clsx from 'clsx';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type MaxWidth = 'sm' | 'md' | 'lg' | 'xl';

export interface ContainerProps {
  children: React.ReactNode;
  className?: string;
  /** Maximum width constraint. Defaults to 'lg' (~1024 px). */
  maxWidth?: MaxWidth;
}

/* ------------------------------------------------------------------ */
/*  Lookup map                                                         */
/* ------------------------------------------------------------------ */

const MAX_WIDTH_MAP: Record<MaxWidth, string> = {
  sm: 'max-w-screen-sm',
  md: 'max-w-screen-md',
  lg: 'max-w-screen-lg',
  xl: 'max-w-screen-xl',
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const Container: React.FC<ContainerProps> = ({
  children,
  className,
  maxWidth = 'lg',
}) => (
  <div
    className={clsx(
      'mx-auto w-full px-4 sm:px-6 lg:px-8',
      MAX_WIDTH_MAP[maxWidth],
      className,
    )}
  >
    {children}
  </div>
);

Container.displayName = 'Container';
