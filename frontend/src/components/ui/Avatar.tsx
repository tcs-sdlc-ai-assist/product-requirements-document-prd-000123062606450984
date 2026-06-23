import React from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import clsx from 'clsx';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type AvatarSize = 'sm' | 'md' | 'lg';

export interface AvatarProps {
  src?: string;
  alt: string;
  fallback: string;
  size?: AvatarSize;
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Size lookup                                                        */
/* ------------------------------------------------------------------ */

const SIZE_MAP: Record<AvatarSize, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  fallback,
  size = 'md',
  className,
}) => (
  <AvatarPrimitive.Root
    className={clsx(
      'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-raised',
      SIZE_MAP[size],
      className,
    )}
  >
    {src && (
      <AvatarPrimitive.Image
        src={src}
        alt={alt}
        className="h-full w-full object-cover"
      />
    )}
    <AvatarPrimitive.Fallback
      delayMs={src ? 600 : 0}
      className="flex h-full w-full items-center justify-center font-medium text-foreground-muted"
    >
      {fallback}
    </AvatarPrimitive.Fallback>
  </AvatarPrimitive.Root>
);

Avatar.displayName = 'Avatar';
