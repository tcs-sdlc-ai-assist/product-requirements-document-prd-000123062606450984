import React from 'react';
import clsx from 'clsx';
import { Hash, X } from '../icons';
import type { Tag } from '../../types';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface TagBadgeProps {
  tag: Tag;
  onRemove?: () => void;
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const TagBadge: React.FC<TagBadgeProps> = ({
  tag,
  onRemove,
  className,
}) => (
  <span
    className={clsx(
      'inline-flex items-center gap-1 rounded-pill px-2 py-0.5',
      'bg-surface-raised border border-border text-xs font-medium text-foreground-muted',
      'transition-colors duration-fast',
      className,
    )}
  >
    <Hash className="h-3 w-3 shrink-0" aria-hidden="true" />
    <span>{tag.name}</span>
    {onRemove && (
      <button
        type="button"
        onClick={onRemove}
        className={clsx(
          'ml-0.5 inline-flex h-3.5 w-3.5 items-center justify-center rounded-full',
          'text-foreground-muted hover:text-foreground hover:bg-border',
          'transition-colors duration-fast',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        )}
        aria-label={`Remove tag ${tag.name}`}
      >
        <X className="h-2.5 w-2.5" aria-hidden="true" />
      </button>
    )}
  </span>
);

TagBadge.displayName = 'TagBadge';
