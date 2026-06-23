import React from 'react';
import { useHighlights } from '../../hooks/useHighlights';
import { EmptyState } from '../ui/EmptyState';
import { Skeleton } from '../ui/Skeleton';
import { Alert } from '../ui/Alert';
import { Quote } from '../icons';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface HighlightListProps {
  bookId: number;
}

/* ------------------------------------------------------------------ */
/*  Loading skeleton                                                   */
/* ------------------------------------------------------------------ */

const HighlightSkeleton: React.FC = () => (
  <div className="space-y-3">
    {[1, 2].map((i) => (
      <div
        key={i}
        className="rounded-md border border-border border-l-4 border-l-primary-200 p-4 space-y-2"
      >
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-12" />
      </div>
    ))}
  </div>
);

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const HighlightList: React.FC<HighlightListProps> = ({ bookId }) => {
  const { data, isLoading, isError } = useHighlights(bookId);

  if (isLoading) return <HighlightSkeleton />;

  if (isError) {
    return (
      <Alert variant="error" title="Error">
        Failed to load highlights. Please try again.
      </Alert>
    );
  }

  const highlights = data?.items ?? [];

  if (highlights.length === 0) {
    return (
      <EmptyState
        icon={Quote}
        title="No highlights captured yet"
        description="Save your favorite passages while reading."
      />
    );
  }

  return (
    <div className="space-y-3">
      {highlights.map((highlight) => (
        <div
          key={highlight.id}
          className="rounded-md border border-border border-l-4 border-l-primary-300 dark:border-l-primary-600 p-4"
        >
          <blockquote className="text-sm italic text-foreground leading-relaxed">
            &ldquo;{highlight.text}&rdquo;
          </blockquote>

          {highlight.page !== null && (
            <p className="mt-2 text-xs text-foreground-muted">
              Page {highlight.page}
            </p>
          )}
        </div>
      ))}
    </div>
  );
};

HighlightList.displayName = 'HighlightList';
