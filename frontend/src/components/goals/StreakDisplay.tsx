import React from 'react';
import clsx from 'clsx';
import type { Streak } from '../../types';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { Flame, Calendar, TrendingUp } from '../icons';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface StreakDisplayProps {
  streak: Streak;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

/** Return a visual fire-scale string based on streak length. */
function getStreakIntensity(days: number): { label: string; color: string } {
  if (days >= 30) return { label: 'Blazing', color: 'text-error-foreground' };
  if (days >= 14) return { label: 'On fire', color: 'text-warning-foreground' };
  if (days >= 7) return { label: 'Heating up', color: 'text-primary-600' };
  if (days >= 1) return { label: 'Lit', color: 'text-foreground-muted' };
  return { label: 'Cold', color: 'text-foreground-muted' };
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const StreakDisplay: React.FC<StreakDisplayProps> = ({ streak }) => {
  const hasStreak =
    streak.current_streak > 0 ||
    streak.longest_streak > 0 ||
    streak.last_read_date !== null;

  if (!hasStreak) {
    return (
      <Card padding="lg">
        <EmptyState
          icon={Flame}
          title="No reading streak yet"
          description="Start reading today to build your streak."
        />
      </Card>
    );
  }

  const intensity = getStreakIntensity(streak.current_streak);
  const isActive = streak.current_streak > 0;

  return (
    <Card padding="lg" className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Flame
          className={clsx(
            'h-5 w-5 stroke-[1.5]',
            isActive ? 'text-primary-600' : 'text-foreground-muted',
            isActive && 'motion-safe:animate-pulse',
          )}
          aria-hidden="true"
        />
        <h3 className="text-base font-semibold text-foreground">
          Reading Streak
        </h3>
      </div>

      {/* Current streak */}
      <div className="flex items-baseline gap-3">
        <span className="text-4xl font-semibold tabular-nums text-foreground">
          {streak.current_streak}
        </span>
        <span className="text-sm text-foreground-muted">
          {streak.current_streak === 1 ? 'day' : 'days'} current
        </span>
      </div>

      {/* Intensity badge */}
      <span
        className={clsx('text-xs font-medium', intensity.color)}
        role="status"
      >
        {intensity.label}
      </span>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-4 border-t border-border pt-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-foreground-muted">
            <TrendingUp className="h-4 w-4 stroke-[1.5]" aria-hidden="true" />
            <span className="text-xs">Longest</span>
          </div>
          <span className="text-sm font-medium tabular-nums text-foreground">
            {streak.longest_streak}{' '}
            {streak.longest_streak === 1 ? 'day' : 'days'}
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-foreground-muted">
            <Calendar className="h-4 w-4 stroke-[1.5]" aria-hidden="true" />
            <span className="text-xs">Last read</span>
          </div>
          <span className="text-sm font-medium text-foreground">
            {formatDate(streak.last_read_date)}
          </span>
        </div>
      </div>
    </Card>
  );
};

StreakDisplay.displayName = 'StreakDisplay';
