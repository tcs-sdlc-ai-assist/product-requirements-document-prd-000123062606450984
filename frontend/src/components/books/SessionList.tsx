import React, { useState } from 'react';
import { useSessions } from '../../hooks/useSessions';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { Pagination } from '../ui/Pagination';
import { Skeleton } from '../ui/Skeleton';
import { Alert } from '../ui/Alert';
import { Clock, BookOpen } from '../icons';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface SessionListProps {
  bookId: number;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

/* ------------------------------------------------------------------ */
/*  Loading skeleton                                                   */
/* ------------------------------------------------------------------ */

const SessionSkeleton: React.FC = () => (
  <div className="space-y-3">
    {[1, 2, 3].map((i) => (
      <div key={i} className="flex items-center gap-4 rounded-md border border-border p-4">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-14" />
        <Skeleton className="h-4 w-16" />
      </div>
    ))}
  </div>
);

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const PAGE_SIZE = 10;

export const SessionList: React.FC<SessionListProps> = ({ bookId }) => {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useSessions(bookId, {
    page,
    page_size: PAGE_SIZE,
  });

  if (isLoading) return <SessionSkeleton />;

  if (isError) {
    return (
      <Alert variant="error" title="Error">
        Failed to load reading sessions. Please try again.
      </Alert>
    );
  }

  const sessions = data?.items ?? [];
  const total = data?.total ?? 0;

  if (sessions.length === 0) {
    return (
      <EmptyState
        icon={Clock}
        title="No sessions logged yet"
        description="Start tracking your reading by logging a session above."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {sessions.map((session) => (
          <Card key={session.id} padding="sm" className="flex items-center gap-4">
            <span className="text-sm font-medium text-foreground">
              {formatDate(session.date)}
            </span>

            <span className="flex items-center gap-1 text-sm text-foreground-muted">
              <Clock className="h-3.5 w-3.5 stroke-[1.5]" aria-hidden="true" />
              {formatDuration(session.duration_minutes)}
            </span>

            <span className="flex items-center gap-1 text-sm text-foreground-muted">
              <BookOpen className="h-3.5 w-3.5 stroke-[1.5]" aria-hidden="true" />
              {session.pages_read} {session.pages_read === 1 ? 'page' : 'pages'}
            </span>
          </Card>
        ))}
      </div>

      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        total={total}
        onPageChange={setPage}
      />
    </div>
  );
};

SessionList.displayName = 'SessionList';
