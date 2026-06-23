import React from 'react';
import clsx from 'clsx';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const Skeleton: React.FC<SkeletonProps> = ({
  className,
  width,
  height,
}) => (
  <div
    aria-hidden="true"
    className={clsx(
      'animate-pulse rounded-sm bg-border/50',
      className,
    )}
    style={{
      width: width !== undefined ? (typeof width === 'number' ? `${width}px` : width) : undefined,
      height: height !== undefined ? (typeof height === 'number' ? `${height}px` : height) : undefined,
    }}
  />
);

Skeleton.displayName = 'Skeleton';
